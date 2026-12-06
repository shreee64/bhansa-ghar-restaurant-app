import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { FoodItem, FoodOption } from '../../models/food-item';
import { CartService } from '../../services/cart.service';
import { MenuService } from '../../services/menu.service';

// one dish page, the id comes from the url (/menu/5)
@Component({
  selector: 'app-item-detail',
  templateUrl: './item-detail.component.html',
  styleUrls: ['./item-detail.component.scss'],
})
export class ItemDetailComponent implements OnInit {
  food?: FoodItem;
  related: FoodItem[] = [];
  quantity = 1;
  selected: FoodOption[] = []; // one pick per row of choices (the first one of each row at start)
  photoOverride = ''; // photo of the picked choice (empty = show the normal photo of the dish)
  note = ''; // special request, e.g. "less spicy"
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private menu: MenuService,
    private cart: CartService,
    private messages: MessageService
  ) {}

  ngOnInit() {
    // paramMap is an observable so this reruns when the id changes
    // (clicking a dish under You may also like keeps the same page)
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.quantity = 1;
      this.note = '';
      this.loading = true;

      this.menu.getItems().subscribe((items) => {
        this.food = items.find((i) => i.id === id);
        this.selected = (this.food?.optionGroups ?? []).map((g) => g.options[0]);
        // first choice of every row starts picked, so its photo shows from the start
        this.photoOverride = this.selected.find((o) => o.image)?.image || '';
        this.preloadPhotos();
        // up to 3 other dishes from the same category
        this.related = items.filter((i) => i.category === this.food?.category && i.id !== id).slice(0, 3);
        this.loading = false;
      });
    });
  }

  // big photo, the tapped choice's photo or the dish photo
  get photo(): string {
    return this.photoOverride || this.food?.image || '';
  }

  // price of one: picked choices added up, or the normal price
  get unitPrice(): number {
    if (this.selected.length === 0) return this.food?.price ?? 0;
    return this.selected.reduce((sum, o) => sum + o.price, 0);
  }

  // button price, changes with quantity and choices
  get totalPrice(): number {
    return this.unitPrice * this.quantity;
  }

  // veg mark follows the picks (Thukpa Veg yes, Thukpa Chicken no)
  get isVeg(): boolean {
    const marked = this.selected.filter((o) => o.veg !== undefined);
    return marked.length > 0 ? marked.every((o) => o.veg) : !!this.food?.veg;
  }

  // name with the picks, like "Thakali Khana Set (Chicken, Dhido)"
  get fullName(): string {
    if (!this.food) return '';
    return this.selected.length > 0 ? this.food.name + ' (' + this.selected.map((o) => o.label).join(', ') + ')' : this.food.name;
  }

  isSelected(groupIndex: number, option: FoodOption): boolean {
    return this.selected[groupIndex] === option;
  }

  selectOption(groupIndex: number, option: FoodOption) {
    this.selected = this.selected.map((s, i) => (i === groupIndex ? option : s));
    // choice has a photo? show it. no photo (like Rice)? use another pick's photo, or the dish photo
    this.photoOverride = option.image || this.selected.find((o) => o.image)?.image || '';
  }

  // load every choice photo in the background so it swaps instantly on tap
  private preloadPhotos() {
    (this.food?.optionGroups ?? []).forEach((g) =>
      g.options.forEach((o) => {
        if (!o.image) return;
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.src = o.image;
      })
    );
  }

  increase() {
    this.quantity++;
  }

  decrease() {
    if (this.quantity > 1) this.quantity--;
  }

  addToCart() {
    if (!this.food) return;
    const name = this.fullName;
    this.cart.add(this.food, this.quantity, this.note, this.selected, this.photo);
    this.messages.add({
      severity: 'success',
      summary: 'Added to cart',
      detail: this.quantity + ' x ' + name,
      life: 1800,
    });
    // reset so it doesn't stay on 3 after adding
    this.quantity = 1;
    this.note = '';
  }

  goBack() {
    // back to the menu with the same category open
    this.router.navigate(['/menu'], { queryParams: { category: this.food?.category } });
  }
}
