import { Component, EventEmitter, Input, Output } from '@angular/core';

// minus, number, plus buttons for the cart, food cards and detail page
// it doesn't touch the cart, it only tells the parent which button was clicked
@Component({
  selector: 'app-quantity-control',
  templateUrl: './quantity-control.component.html',
  styleUrls: ['./quantity-control.component.scss'],
})
export class QuantityControlComponent {
  @Input() value = 1;
  @Input() block = false; // true = stretch to the full width of the parent
  @Output() increase = new EventEmitter<void>();
  @Output() decrease = new EventEmitter<void>();
}
