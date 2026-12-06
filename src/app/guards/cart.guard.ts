import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartService } from '../services/cart.service';

// guard runs before the page opens
// empty cart (even if /checkout is typed in the url) goes to the cart page
export const cartHasItemsGuard: CanActivateFn = () => {
  const cart = inject(CartService);
  const router = inject(Router);

  // true lets them in, a url tree redirects
  return cart.getItems().length > 0 ? true : router.createUrlTree(['/cart']);
};
