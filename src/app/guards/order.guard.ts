import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { OrderService } from '../services/order.service';

// /order/BG123456 only opens if that order exists, otherwise home
export const orderExistsGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const orders = inject(OrderService);
  const router = inject(Router);

  const id = route.paramMap.get('id') ?? '';
  return orders.getOrder(id) ? true : router.createUrlTree(['/']);
};
