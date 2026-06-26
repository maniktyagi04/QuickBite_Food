import { MenuItem } from './Menu';

export class CartItem {
  public menuItem: MenuItem;
  public quantity: number;

  constructor(menuItem: MenuItem, quantity: number) {
    this.menuItem = menuItem;
    this.quantity = quantity;
  }
}

export class Cart {
  public userId: string;
  private _items: CartItem[]; // Composition: Cart owns its CartItems

  constructor(userId: string, items: CartItem[] = []) {
    this.userId = userId;
    this._items = items;
  }

  // Encapsulated list retrieval
  public getItems(): CartItem[] {
    return [...this._items];
  }

  public addItem(item: MenuItem, quantity: number): void {
    const existing = this._items.find(i => i.menuItem.id === item.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this._items.push(new CartItem(item, quantity));
    }
  }

  public removeItem(itemId: string): void {
    this._items = this._items.filter(i => i.menuItem.id !== itemId);
  }

  public updateQuantity(itemId: string, quantity: number): void {
    const item = this._items.find(i => i.menuItem.id === itemId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(itemId);
      } else {
        item.quantity = quantity;
      }
    }
  }

  public clear(): void {
    this._items = [];
  }

  // Encapsulated read-only getter for calculation
  public get totalAmount(): number {
    return this._items.reduce((total, item) => total + item.menuItem.price * item.quantity, 0);
  }
}
