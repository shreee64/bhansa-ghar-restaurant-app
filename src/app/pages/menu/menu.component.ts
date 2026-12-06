import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Category, FoodItem } from '../../models/food-item';
import { MenuService } from '../../services/menu.service';

// menu page, the category lives in the url (/menu?category=momo)
// so the back button works and home can link straight to one
@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
})
export class MenuComponent implements OnInit {
  categories: Category[] = [];
  items: FoodItem[] = [];

  selectedCategory = 'all';
  searchText = '';

  loading = true;
  error = false;

  // only used to draw the grey boxes while the menu is loading
  placeholders = [1, 2, 3, 4, 5, 6];

  constructor(private menu: MenuService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit() {
    // listen to the url so the chips follow ?category=momo
    this.route.queryParamMap.subscribe((params) => {
      this.selectedCategory = params.get('category') || 'all';
    });

    this.menu.getCategories().subscribe((c) => (this.categories = c));

    this.menu.getItems().subscribe({
      next: (items) => {
        this.items = items;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      },
    });
  }

  // must match the category and the search text (name or description)
  get filteredItems(): FoodItem[] {
    const text = this.searchText.trim().toLowerCase();

    return this.items.filter((item) => {
      const inCategory = this.selectedCategory === 'all' || item.category === this.selectedCategory;
      const matchesText =
        !text || item.name.toLowerCase().includes(text) || item.description.toLowerCase().includes(text);
      return inCategory && matchesText;
    });
  }

  // stops angular redrawing every card when the list changes
  trackById(index: number, item: FoodItem) {
    return item.id;
  }

  clearFilters() {
    this.searchText = '';
    // going to /menu with no query removes the category too
    this.router.navigate(['/menu']);
  }
}
