import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { MenuComponent } from './pages/menu/menu.component';
import { ItemDetailComponent } from './pages/item-detail/item-detail.component';
import { CartComponent } from './pages/cart/cart.component';
import { CheckoutComponent } from './pages/checkout/checkout.component';
import { ConfirmationComponent } from './pages/confirmation/confirmation.component';
import { OrdersComponent } from './pages/orders/orders.component';
import { cartHasItemsGuard } from './guards/cart.guard';
import { orderExistsGuard } from './guards/order.guard';

// all the pages
const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Bhansa Ghar | Order food online' },
  { path: 'menu', component: MenuComponent, title: 'Menu | Bhansa Ghar' },
  { path: 'menu/:id', component: ItemDetailComponent, title: 'Dish | Bhansa Ghar' },
  { path: 'cart', component: CartComponent, title: 'Your cart | Bhansa Ghar' },
  { path: 'checkout', component: CheckoutComponent, canActivate: [cartHasItemsGuard], title: 'Checkout | Bhansa Ghar' },
  { path: 'order/:id', component: ConfirmationComponent, canActivate: [orderExistsGuard], title: 'Your order | Bhansa Ghar' },
  { path: 'orders', component: OrdersComponent, title: 'My orders | Bhansa Ghar' },
  // unknown urls go home
  { path: '**', redirectTo: '' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
