import { Component, Input, OnChanges } from '@angular/core';

@Component({
  selector: 'app-food-image',
  templateUrl: './food-image.component.html',
  styleUrls: ['./food-image.component.scss'],
})
export class FoodImageComponent implements OnChanges {
  @Input() src = '';
  @Input() alt = '';
  @Input() category = '';
  @Input() showFallback = true;

  failed = false;

  ngOnChanges(): void {
    this.failed = false;
  }

  onImageError(): void {
    this.failed = true;
  }
}
