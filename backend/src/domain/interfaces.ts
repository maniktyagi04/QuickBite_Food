import { Restaurant, MenuItem } from './Menu';
import { Order } from './Order';
import { Cart } from './Cart';

export interface CustomerActions {
  viewRestaurants(): Promise<Restaurant[]>;
  addToCart(cart: Cart, item: MenuItem, quantity: number): void;
  placeOrder(cart: Cart, paymentMethod: string): Promise<Order>;
}

export interface AdminActions {
  addMenuItem(restaurant: Restaurant, item: MenuItem): void;
  manageOrders(): Promise<Order[]>;
}

export interface PaymentMethod {
  pay(amount: number): string;
}
