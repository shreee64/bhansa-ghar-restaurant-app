import { Component } from '@angular/core';
import { CartService } from '../../services/cart.service';

// top bar, phones only show the logo because the links are in the bottom nav
@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  count$ = this.cart.count$;

  constructor(private cart: CartService) {}

  // the logo link already opens the home page
  // if we are on the home page already, nothing changes, so we scroll up to show it did something
  goHome(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
