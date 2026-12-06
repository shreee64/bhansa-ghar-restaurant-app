import { Component } from '@angular/core';
import { MenuService } from '../../services/menu.service';

// first page, hero then categories then popular dishes
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  // these are observables, and the template reads them with the async pipe
  categories$ = this.menu.getCategories();
  popular$ = this.menu.getPopular();

  // petal angles for the hero mandala
  // 16 big ones, 22.5 degrees apart (360 / 16)
  petals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  // 8 small ones in between, 45 degrees apart
  innerPetals = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);

  constructor(private menu: MenuService) {}
}
