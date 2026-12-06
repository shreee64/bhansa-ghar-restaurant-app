import { Component } from '@angular/core';
import { CartService } from '../../services/cart.service';

// tab bar for phones, the css hides it on bigger screens
@Component({
  selector: 'app-bottom-nav',
  templateUrl: './bottom-nav.component.html',
  styleUrls: ['./bottom-nav.component.scss'],
})
export class BottomNavComponent {
  count$ = this.cart.count$;

  constructor(private cart: CartService) {}
}
