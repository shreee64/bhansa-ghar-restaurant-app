import { Component } from '@angular/core';
import { combineLatest, map } from 'rxjs';
import { CartItem, lineKey } from '../../models/cart-item';
import { CartService, PROMOS } from '../../services/cart.service';

// cart page, the real work is in CartService
@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
})
export class CartComponent {
  // one object for the whole template so it needs a single async pipe
  // recalculated when the cart or promo changes
  vm$ = combineLatest([this.cart.items$, this.cart.promo$]).pipe(
    map(([items, promo]) => {
      // delivery isn't known yet (chosen at checkout) so this works it out like pickup
      const totals = this.cart.getTotals(items, 'pickup', promo);
      return { items, promo, promoLabel: promo ? PROMOS[promo].label : '', ...totals };
    })
  );

  promoText = '';
  promoError = '';

  constructor(private cart: CartService) {}

  change(item: CartItem, amount: number) {
    this.cart.changeQuantity(lineKey(item), amount);
  }

  remove(item: CartItem) {
    this.cart.remove(lineKey(item));
  }

  clearCart() {
    this.cart.clear();
  }

  applyPromo() {
    // gives back an error text, or null if the code worked
    this.promoError = this.cart.applyPromo(this.promoText) ?? '';
    if (!this.promoError) this.promoText = '';
  }

  removePromo() {
    this.cart.removePromo();
  }

  trackById(index: number, item: CartItem) {
    return lineKey(item);
  }
}
