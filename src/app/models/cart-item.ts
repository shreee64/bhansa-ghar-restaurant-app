import { FoodItem } from './food-item';

// a dish in the cart and how many
// note is the special request ("less spicy"), option is the choice made, like Chicken for a Thukpa
export interface CartItem {
  food: FoodItem;
  quantity: number;
  note?: string;
  option?: string;
}

// same dish with a different choice is a different line (Thukpa Veg and Thukpa Egg)
export function lineKey(item: Pick<CartItem, 'food' | 'option'>): string {
  return item.option ? item.food.id + ':' + item.option : String(item.food.id);
}
