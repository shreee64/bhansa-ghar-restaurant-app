import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Order } from '../../models/order';
import { CartService } from '../../services/cart.service';
import { ORDER_STEPS, OrderService } from '../../services/order.service';

// my orders, everything placed from this browser, newest first
@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent {
  // reverse so the newest is on top, slice first so the saved array isn't changed
  orders: Order[] = this.orderService.getAllOrders().slice().reverse();

  constructor(
    private orderService: OrderService,
    private cart: CartService,
    private router: Router,
    private messages: MessageService
  ) {}

  statusText(order: Order): string {
    return ORDER_STEPS[order.type][this.orderService.getStatusStep(order)];
  }

  // a short line like "2 x Steam Chicken Momo, 1 x Masala Tea"
  itemsText(order: Order): string {
    return order.items.map((i) => i.quantity + ' × ' + i.food.name).join(', ');
  }

  // put the same dishes in the cart again
  orderAgain(order: Order) {
    order.items.forEach((i) => this.cart.addLine(i));
    this.messages.add({ severity: 'success', summary: 'Added to cart', detail: 'Same dishes as order ' + order.id, life: 2000 });
    this.router.navigate(['/cart']);
  }
}
