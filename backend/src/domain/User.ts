import { CustomerActions, AdminActions } from './interfaces';
import { Restaurant, MenuItem } from './Menu';
import { Order } from './Order';
import { Cart } from './Cart';

export class User {
  public id: string;
  public name: string;
  public email: string;
  public role: string;
  private _passwordHash: string; // Encapsulated private field

  constructor(id: string, name: string, email: string, role: string, passwordHash: string) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.role = role;
    this._passwordHash = passwordHash;
  }

  // Getter for encapsulated password hash
  public get passwordHash(): string {
    return this._passwordHash;
  }

  // Setter for encapsulated password hash
  public set passwordHash(newHash: string) {
    if (!newHash) throw new Error("Password hash cannot be empty.");
    this._passwordHash = newHash;
  }

  // Secure serialization method to protect raw fields like _passwordHash
  public toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role
    };
  }
}

export class Customer extends User implements CustomerActions {
  public address?: string;

  constructor(id: string, name: string, email: string, passwordHash: string, address?: string) {
    super(id, name, email, 'CUSTOMER', passwordHash);
    this.address = address;
  }

  public async viewRestaurants(): Promise<Restaurant[]> {
    return [];
  }

  public addToCart(cart: Cart, item: MenuItem, quantity: number): void {
    cart.addItem(item, quantity);
  }

  public async placeOrder(cart: Cart, paymentMethod: string): Promise<Order> {
    const orderItems = cart.getItems().map(ci => ({
      id: Math.random().toString(36).substring(7),
      menuItemId: ci.menuItem.id,
      quantity: ci.quantity,
      price: ci.menuItem.price
    }));

    const order = new Order(
      Math.random().toString(36).substring(7),
      this.id,
      orderItems,
      cart.totalAmount,
      'PENDING',
      new Date()
    );
    return order;
  }

  public override toJSON() {
    return {
      ...super.toJSON(),
      address: this.address
    };
  }
}

export class Admin extends User implements AdminActions {
  public department?: string;

  constructor(id: string, name: string, email: string, passwordHash: string, department?: string) {
    super(id, name, email, 'ADMIN', passwordHash);
    this.department = department;
  }

  public addMenuItem(restaurant: Restaurant, item: MenuItem): void {
    restaurant.addMenuItem(item);
  }

  public async manageOrders(): Promise<Order[]> {
    return [];
  }

  public override toJSON() {
    return {
      ...super.toJSON(),
      department: this.department
    };
  }
}
