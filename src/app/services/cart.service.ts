import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { CartItem, lineKey } from '../models/cart-item';
import { FoodItem, FoodOption } from '../models/food-item';
import { OrderType, Totals } from '../models/order';

const CART_KEY = 'bhansaghar_cart';
const PROMO_KEY = 'bhansaghar_promo';

// price rules, change the numbers here only
export const VAT_RATE = 0.13; // Nepal VAT
export const DELIVERY_FEE = 100;
export const FREE_DELIVERY_ABOVE = 1500;

// promo codes: percent takes % off the food, freeship removes the delivery fee
export const PROMOS: Record<string, { label: string; kind: 'percent' | 'freeship'; value: number }> = {
  WELCOME10: { label: '10% off your food', kind: 'percent', value: 10 },
  FREESHIP: { label: 'Free delivery', kind: 'freeship', value: 0 },
};

// all cart logic is here so every page shares one cart
// components never change it themselves, they call these methods
@Injectable({ providedIn: 'root' })
export class CartService {
  // BehaviorSubject keeps the latest value, so a component opening later still gets the current cart
  // starts from LocalStorage so a refresh keeps the cart
  private cart = new BehaviorSubject<CartItem[]>(this.loadCart());
  private promoCode = new BehaviorSubject<string | null>(this.loadPromo());

  // read only streams for the components
  items$ = this.cart.asObservable();
  promo$ = this.promoCode.asObservable();
  count$ = this.items$.pipe(map((items) => items.reduce((sum, i) => sum + i.quantity, 0)));
  subtotal$ = this.items$.pipe(map((items) => this.getSubtotal(items)));

  // add a dish, if it's already there only the quantity goes up
  // a new note replaces the old one (only if something was typed)
  // for dishes with choices the cart keeps a copy with the new name, price and photo
  // so every page shows the right thing without extra code
  add(food: FoodItem, quantity = 1, note = '', options: FoodOption[] = [], image = '') {
    this.addLine({
      food: options.length > 0 ? this.withOptions(food, options, image) : food,
      quantity,
      note: note.trim() || undefined,
      option: options.length > 0 ? options.map((o) => o.label).join(', ') : undefined,
    });
  }

  // add a ready made line (used by Order again)
  addLine(line: CartItem) {
    const items = this.cart.value.map((i) => ({ ...i })); // copy, so we don't edit the old array
    const key = lineKey(line);
    const found = items.find((i) => lineKey(i) === key);
    const note = (line.note || '').trim();

    if (found) {
      found.quantity += line.quantity;
      if (note) found.note = note;
    } else {
      items.push({ ...line, note: note || undefined });
    }
    this.updateCart(items);
  }

  // change goes up or down by one, a line at 0 gets filtered out
  // key comes from lineKey(item)
  changeQuantity(key: string, change: number) {
    const items = this.cart.value
      .map((i) => (lineKey(i) === key ? { ...i, quantity: i.quantity + change } : i))
      .filter((i) => i.quantity > 0);
    this.updateCart(items);
  }

  remove(key: string) {
    this.updateCart(this.cart.value.filter((i) => lineKey(i) !== key));
  }

  // empty the cart and forget the promo, it was for that order
  clear() {
    this.updateCart([]);
    this.setPromo(null);
  }

  // returns an error message, or null when the code is fine
  applyPromo(code: string): string | null {
    const clean = code.trim().toUpperCase();
    if (!clean) return 'Type a promo code first.';
    if (!PROMOS[clean]) return 'This promo code is not valid.';
    this.setPromo(clean);
    return null;
  }

  removePromo() {
    this.setPromo(null);
  }

  getPromo(): string | null {
    return this.promoCode.value;
  }

  // the cart right now without subscribing (guard and checkout use it)
  getItems(): CartItem[] {
    return this.cart.value;
  }

  getSubtotal(items: CartItem[]): number {
    return items.reduce((sum, i) => sum + i.food.price * i.quantity, 0);
  }

  // all the maths in one place so cart, checkout and confirmation never disagree
  // order is food total, minus promo, VAT on the rest, plus delivery
  getTotals(items: CartItem[], type: OrderType, promo: string | null = this.promoCode.value): Totals {
    const subtotal = this.getSubtotal(items);
    const rule = promo ? PROMOS[promo] : undefined;

    const discount = rule?.kind === 'percent' ? Math.round((subtotal * rule.value) / 100) : 0;
    const vat = Math.round((subtotal - discount) * VAT_RATE);

    let deliveryFee = 0;
    if (type === 'delivery' && subtotal > 0 && subtotal < FREE_DELIVERY_ABOVE) {
      deliveryFee = DELIVERY_FEE;
    }
    if (rule?.kind === 'freeship') deliveryFee = 0;

    return { subtotal, discount, vat, deliveryFee, total: subtotal - discount + vat + deliveryFee };
  }

  // makes a copy of the dish for the chosen options, like "Thakali Khana Set (Chicken, Dhido)"
  // price is the choices added up, veg only if every marked choice is veg
  // photo is the one the customer saw, or else the first choice with a photo
  private withOptions(food: FoodItem, options: FoodOption[], image = ''): FoodItem {
    const { optionGroups, ...rest } = food;
    const marked = options.filter((o) => o.veg !== undefined);
    return {
      ...rest,
      name: food.name + ' (' + options.map((o) => o.label).join(', ') + ')',
      price: options.reduce((sum, o) => sum + o.price, 0),
      veg: marked.length > 0 ? marked.every((o) => o.veg) : food.veg,
      image: image || options.find((o) => o.image)?.image || food.image,
    };
  }

  // every change goes through here, tell the app then save a copy in the browser
  private updateCart(items: CartItem[]) {
    this.cart.next(items);
    this.save(CART_KEY, items);
  }

  private setPromo(code: string | null) {
    this.promoCode.next(code);
    this.save(PROMO_KEY, code);
  }

  private save(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // storage can be full or blocked (private mode)
      // the app still works, it just won't survive a refresh
    }
  }

  private loadCart(): CartItem[] {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  }

  private loadPromo(): string | null {
    try {
      const saved = localStorage.getItem(PROMO_KEY);
      const code = saved ? JSON.parse(saved) : null;
      return code && PROMOS[code] ? code : null;
    } catch (e) {
      return null;
    }
  }
}
