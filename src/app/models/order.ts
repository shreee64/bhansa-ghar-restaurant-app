import { CartItem } from './cart-item';

// delivery = we bring it, pickup = the customer comes to the restaurant
export type OrderType = 'delivery' | 'pickup';

// numbers for the order summary, always from CartService.getTotals()
export interface Totals {
  subtotal: number;
  discount: number; // money taken off by a promo code
  vat: number;
  deliveryFee: number;
  total: number;
}

export interface Customer {
  name: string;
  phone: string;
  email: string;
  city: string;
  area: string; // area or tole, e.g. Baneshwor
  address: string; // house number, street, landmark
  notes: string;
}

export interface Order extends Totals {
  id: string;
  date: string; // ISO date text
  type: OrderType;
  slot: string; // "As soon as possible" or a time like "6:30 PM"
  payment: string; // "Cash", "eSewa (demo)" ...
  promo: string | null;
  customer: Customer;
  items: CartItem[];
}
