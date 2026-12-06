import { Component, Input, OnInit } from '@angular/core';
import { Observable, map } from 'rxjs';
import { MessageService } from 'primeng/api';
import { lineKey } from '../../models/cart-item';
import { FoodItem } from '../../models/food-item';
import { CartService } from '../../services/cart.service';

// one dish card, used on home, menu and under You may also like
@Component({
  selector: 'app-food-card',
  templateUrl: './food-card.component.html',
  styleUrls: ['./food-card.component.scss'],
})
export class FoodCardComponent implements OnInit {
  @Input() food!: FoodItem;

  // how many of this dish are in the cart, 0 shows the Add button
  quantity$!: Observable<number>;

  constructor(private cart: CartService, private messages: MessageService) {}

  ngOnInit() {
    // food isn't set yet in the constructor so this waits for ngOnInit
    this.quantity$ = this.cart.items$.pipe(
      map((items) => items.find((i) => lineKey(i) === lineKey({ food: this.food }))?.quantity ?? 0)
    );
  }

  // dishes with choices (like Thukpa) need a pick first, so the card opens the dish page
  get hasOptions(): boolean {
    return (this.food.optionGroups?.length ?? 0) > 0;
  }

  // those show From Rs ..., the cheapest choice of every row added up
  get displayPrice(): number {
    if (!this.food.optionGroups) return this.food.price;
    return this.food.optionGroups.reduce((sum, g) => sum + Math.min(...g.options.map((o) => o.price)), 0);
  }

  add() {
    this.cart.add(this.food);
    this.messages.add({ severity: 'success', summary: 'Added to cart', detail: this.food.name, life: 1500 });
  }

  // amount goes up or down by one
  change(amount: number) {
    this.cart.changeQuantity(lineKey({ food: this.food }), amount);
  }
}
