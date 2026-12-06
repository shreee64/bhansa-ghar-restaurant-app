import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { OrderType } from '../../models/order';
import { CartService, PROMOS } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';

// kitchen hours, 10am to 9pm
const OPEN_HOUR = 10;
const CLOSE_HOUR = 21;

// checkout page, uses a reactive form so the rules (required, phone format)
// live here and the html only shows inputs and errors
@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss'],
})
export class CheckoutComponent implements OnInit {
  // read the cart once, the guard already checked it isn't empty
  // no subscribe needed, it can't change on this page
  items = this.cart.getItems();
  promo = this.cart.getPromo();
  promoLabel = this.promo ? PROMOS[this.promo].label : '';

  typeOptions = [
    { label: 'Delivery', value: 'delivery' },
    { label: 'Pickup', value: 'pickup' },
  ];

  // valley cities we deliver to
  cities = ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Kirtipur', 'Madhyapur Thimi'];

  // no real payment (no backend), eSewa and Khalti are just for show
  payments = [
    { id: 'cash', label: 'Cash', note: 'Pay with cash when you get the food' },
    { id: 'esewa', label: 'eSewa (demo)', note: 'Only for the demo, no money is taken' },
    { id: 'khalti', label: 'Khalti (demo)', note: 'Only for the demo, no money is taken' },
  ];

  timeSlots: string[] = this.buildTimeSlots();

  // each field is [start value, validators]
  form = this.fb.group({
    orderType: ['delivery' as OrderType],
    name: ['', [Validators.required, Validators.minLength(2)]],
    // nepali mobiles start with 98 or 97 and have 10 digits
    phone: ['', [Validators.required, Validators.pattern(/^9[78]\d{8}$/)]],
    email: ['', Validators.email],
    city: ['Kathmandu'],
    area: ['', Validators.required],
    address: ['', [Validators.required, Validators.minLength(5)]],
    notes: [''],
    slot: [this.timeSlots[0]],
    payment: ['cash'],
    saveDetails: [true],
  });

  placing = false;

  constructor(
    private fb: FormBuilder,
    private cart: CartService,
    private orders: OrderService,
    private router: Router,
    private messages: MessageService
  ) {}

  ngOnInit() {
    // fill the form in if they ordered before
    const saved = this.orders.getSavedCustomer();
    if (saved) {
      this.form.patchValue({
        name: saved.name,
        phone: saved.phone,
        email: saved.email,
        city: saved.city || 'Kathmandu',
        area: saved.area,
        address: saved.address,
      });
    }

    // address and area only matter for delivery, pickup drops their rules
    // or the form could never be valid without an address
    this.form.controls.orderType.valueChanges.subscribe((type) => {
      const address = this.form.controls.address;
      const area = this.form.controls.area;

      if (type === 'delivery') {
        address.setValidators([Validators.required, Validators.minLength(5)]);
        area.setValidators(Validators.required);
      } else {
        address.clearValidators();
        area.clearValidators();
      }
      address.updateValueAndValidity();
      area.updateValueAndValidity();
    });
  }

  // getters, so the total updates by itself when delivery or pickup is switched

  get orderType(): OrderType {
    return this.form.controls.orderType.value as OrderType;
  }

  get totals() {
    return this.cart.getTotals(this.items, this.orderType, this.promo);
  }

  // only show an error after the field was touched
  showError(field: string): boolean {
    const control = this.form.get(field);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  // time choices: As soon as possible while we are open, then a slot every 30 minutes
  private buildTimeSlots(): string[] {
    const slots: string[] = [];
    const now = new Date();
    const hour = now.getHours() + now.getMinutes() / 60;

    if (hour >= OPEN_HOUR && hour < CLOSE_HOUR - 0.75) {
      slots.push('As soon as possible');
    }

    // earliest slot is 45 minutes from now, rounded up to the half hour
    const t = new Date(now.getTime() + 45 * 60000);
    t.setMinutes(t.getMinutes() <= 30 ? 30 : 60, 0, 0);

    // too early or too late? start at 10:30, tomorrow if it's late
    if (t.getHours() < OPEN_HOUR) {
      t.setHours(OPEN_HOUR, 30, 0, 0);
    } else if (t.getHours() >= CLOSE_HOUR) {
      t.setDate(t.getDate() + 1);
      t.setHours(OPEN_HOUR, 30, 0, 0);
    }

    const today = now.getDate();
    for (let i = 0; i < 8 && t.getHours() < CLOSE_HOUR; i++) {
      const time = t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      slots.push(t.getDate() === today ? time : 'Tomorrow ' + time);
      t.setMinutes(t.getMinutes() + 30);
    }
    return slots;
  }

  placeOrder() {
    // stop if something is wrong and show all the errors
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.messages.add({
        severity: 'warn',
        summary: 'Please check the form',
        detail: 'Some details are missing or not correct.',
        life: 3000,
      });
      return;
    }

    this.placing = true;
    const v = this.form.value;
    const delivery = this.orderType === 'delivery';

    const customer = {
      name: (v.name ?? '').trim(),
      phone: v.phone ?? '',
      email: v.email ?? '',
      city: v.city ?? '',
      area: (v.area ?? '').trim(),
      address: (v.address ?? '').trim(),
      notes: (v.notes ?? '').trim(),
    };

    const order = this.orders.placeOrder({
      type: this.orderType,
      slot: v.slot ?? '',
      payment: this.payments.find((p) => p.id === v.payment)?.label ?? 'Cash',
      promo: this.promo,
      // pickup orders don't need an address
      customer: delivery ? customer : { ...customer, city: '', area: '', address: '' },
      items: this.items,
      ...this.totals,
    });

    // email the order to the restaurant
    this.orders.sendToEmail(order);

    // remember the details, or forget them if the box was unticked
    if (v.saveDetails) {
      this.orders.saveCustomer(customer);
    } else {
      this.orders.forgetCustomer();
    }

    // order is saved, so empty the cart and open the order page
    this.cart.clear();
    this.router.navigate(['/order', order.id]);
  }
}
