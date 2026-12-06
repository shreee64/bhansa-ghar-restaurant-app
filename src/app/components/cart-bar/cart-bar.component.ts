import { Component } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { combineLatest, filter, map, startWith } from 'rxjs';
import { CartService } from '../../services/cart.service';

// sticky View cart bar, shows the item count and subtotal, hidden when the cart is empty
@Component({
  selector: 'app-cart-bar',
  templateUrl: './cart-bar.component.html',
  styleUrls: ['./cart-bar.component.scss'],
})
export class CartBarComponent {
  // no point showing it on the cart, checkout, order pages or a single dish (/menu/5)
  private hiddenOn = /^\/(cart|checkout|order|orders|menu\/\d+)/;

  // gives a new value whenever the count, subtotal or url changes
  vm$ = combineLatest([
    this.cart.count$,
    this.cart.subtotal$,
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
      startWith(this.router.url)
    ),
  ]).pipe(
    map(([count, subtotal, url]) => ({
      count,
      subtotal,
      visible: count > 0 && !this.hiddenOn.test(url),
    }))
  );

  constructor(private cart: CartService, private router: Router) {}
}
