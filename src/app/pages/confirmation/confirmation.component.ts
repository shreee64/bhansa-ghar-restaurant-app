import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Order } from '../../models/order';
import { ORDER_STEPS, OrderService } from '../../services/order.service';

// page for one order (/order/BG123456), also where we land after ordering
@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss'],
})
export class ConfirmationComponent {
  // the guard already checked that this order exists, so the ! is safe
  order: Order = this.orders.getOrder(this.route.snapshot.paramMap.get('id') ?? '')!;

  steps = ORDER_STEPS[this.order.type];
  currentStep = this.orders.getStatusStep(this.order);

  constructor(private route: ActivatedRoute, private orders: OrderService) {}
}
