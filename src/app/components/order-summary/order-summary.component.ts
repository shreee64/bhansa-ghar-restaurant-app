import { Component, Input } from '@angular/core';

// price lines for the cart, checkout and order page
// only displays numbers, the maths is in CartService.getTotals()
@Component({
  selector: 'app-order-summary',
  templateUrl: './order-summary.component.html',
  styleUrls: ['./order-summary.component.scss'],
})
export class OrderSummaryComponent {
  @Input() subtotal = 0;
  @Input() discount = 0;
  @Input() promo: string | null = null;
  @Input() vat = 0;
  // null means "we don't know yet" (cart page), 0 means free
  @Input() deliveryFee: number | null = null;
  @Input() total = 0;
}
