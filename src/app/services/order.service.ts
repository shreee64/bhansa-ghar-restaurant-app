import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FORMSPREE_ID } from '../config';
import { Customer, Order } from '../models/order';

const ORDERS_KEY = 'bhansaghar_orders';
const CUSTOMER_KEY = 'bhansaghar_customer';

// steps of an order, no server so getStatusStep() guesses from the minutes since it was placed (demo)
export const ORDER_STEPS = {
  delivery: ['Order received', 'Preparing', 'On the way', 'Delivered'],
  pickup: ['Order received', 'Preparing', 'Ready for pickup', 'Collected'],
};

// places orders, no server so they are only saved in LocalStorage
// with a backend the POST request would go here
@Injectable({ providedIn: 'root' })
export class OrderService {
  // also kept in memory in case LocalStorage is blocked, so the confirmation page still works
  private memory: Order[] = [];

  constructor(private http: HttpClient) {}

  // checkout sends everything but the id and date, added here
  placeOrder(data: Omit<Order, 'id' | 'date'>): Order {
    const order: Order = {
      ...data,
      // BG plus the last 6 digits of the time, like BG514534
      id: 'BG' + Date.now().toString().slice(-6),
      date: new Date().toISOString(),
    };

    this.memory = [...this.getAllOrders(), order];
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(this.memory));
    } catch (e) {
      // ignore it, the memory copy is enough for this visit
    }
    return order;
  }

  // sends the order to the restaurant email with Formspree
  // if it fails (no internet, wrong id) nothing happens, the customer still gets the confirmation
  sendToEmail(order: Order): void {
    if (!FORMSPREE_ID) return;

    const c = order.customer;
    const lines = order.items.map(
      (i) => i.quantity + ' x ' + i.food.name + ' (Rs ' + i.food.price * i.quantity + ')' + (i.note ? ' - ' + i.note : '')
    );

    const body: Record<string, string> = {
      _subject: 'New order ' + order.id + ' - ' + c.name + ' (' + order.type + ')',
      order_id: order.id,
      type: order.type,
      time: order.slot,
      payment: order.payment,
      name: c.name,
      phone: c.phone,
      address: order.type === 'delivery' ? [c.address, c.area, c.city].filter(Boolean).join(', ') : 'Pickup',
      notes: c.notes || '-',
      items: lines.join('\n'),
      total: 'Rs ' + order.total,
    };
    // Formspree uses the email field as the reply address
    if (c.email) body['email'] = c.email;

    this.http
      .post('https://formspree.io/f/' + FORMSPREE_ID, body, { headers: { Accept: 'application/json' } })
      .subscribe({ error: () => {} });
  }

  // every saved order, oldest first
  getAllOrders(): Order[] {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // fall through to the memory copy
    }
    return this.memory;
  }

  getOrder(id: string): Order | undefined {
    return this.getAllOrders().find((o) => o.id === id);
  }

  // which step of ORDER_STEPS the order is on (0 received, 3 done)
  getStatusStep(order: Order): number {
    const minutes = (Date.now() - new Date(order.date).getTime()) / 60000;
    if (minutes < 2) return 0;
    if (minutes < 12) return 1;
    if (minutes < 35) return 2;
    return 3;
  }

  // saved details for next time
  saveCustomer(customer: Customer) {
    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    } catch (e) {
      // not important
    }
  }

  getSavedCustomer(): Customer | null {
    try {
      const saved = localStorage.getItem(CUSTOMER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  }

  forgetCustomer() {
    try {
      localStorage.removeItem(CUSTOMER_KEY);
    } catch (e) {
      // not important
    }
  }
}
