import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';
import { Category, FoodItem, MenuData } from '../models/food-item';

// gets the menu from the json files in assets
// a real project would call an API but the task says no backend
// only this service knows where the data comes from, so switching to an API changes just this file
@Injectable({ providedIn: 'root' })
export class MenuService {
  // menu.json is the menu, food-images.json can set the photos:
  //   "Dish name" is the dish photo
  //   "Dish name > Choice" is the photo for that choice
  // no photo there? the one in menu.json is used
  // no food-images.json? the menu still loads
  // shareReplay(1) so the files are fetched only once
  private menu$: Observable<MenuData> = forkJoin({
    menu: this.http.get<MenuData>('assets/data/menu.json'),
    photos: this.http
      .get<Record<string, string>>('assets/data/food-images.json')
      .pipe(catchError(() => of({} as Record<string, string>))),
  }).pipe(
    map(({ menu, photos }) => {
      const photo = (key: string) => (photos[key] || '').trim();
      return {
        ...menu,
        items: menu.items.map((item) => ({
          ...item,
          image: photo(item.name) || item.image,
          ...(item.optionGroups && {
            optionGroups: item.optionGroups.map((group) => ({
              ...group,
              options: group.options.map((o) => ({ ...o, image: photo(item.name + ' > ' + o.label) || o.image })),
            })),
          }),
        })),
      };
    }),
    shareReplay(1)
  );

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.menu$.pipe(map((m) => m.categories));
  }

  getItems(): Observable<FoodItem[]> {
    return this.menu$.pipe(map((m) => m.items));
  }

  getItem(id: number): Observable<FoodItem | undefined> {
    return this.getItems().pipe(map((items) => items.find((i) => i.id === id)));
  }

  // dishes with popular true in menu.json
  getPopular(): Observable<FoodItem[]> {
    return this.getItems().pipe(map((items) => items.filter((i) => i.popular)));
  }
}
