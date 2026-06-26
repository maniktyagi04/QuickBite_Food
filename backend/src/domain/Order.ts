export class OrderItem {
  public id: string;
  public menuItemId: string;
  public quantity: number;
  public price: number;

  constructor(id: string, menuItemId: string, quantity: number, price: number) {
    this.id = id;
    this.menuItemId = menuItemId;
    this.quantity = quantity;
    this.price = price;
  }
}

export class Order {
  public id: string;
  public userId: string;
  private _items: OrderItem[]; // Composition: Order owns its OrderItems
  private _totalAmount: number; // Encapsulated private field
  private _status: string; // Encapsulated private field
  public createdAt: Date;

  constructor(id: string, userId: string, items: OrderItem[], totalAmount: number, status: string, createdAt: Date) {
    this.id = id;
    this.userId = userId;
    this._items = items;
    this._totalAmount = totalAmount;
    this._status = status;
    this.createdAt = createdAt;
  }

  // Encapsulated getters & setters
  public get items(): OrderItem[] {
    return [...this._items];
  }

  public get totalAmount(): number {
    return this._totalAmount;
  }

  public get status(): string {
    return this._status;
  }

  public set status(newStatus: string) {
    const validStatuses = ['PENDING', 'PAID', 'COMPLETED', 'CANCELLED'];
    if (!validStatuses.includes(newStatus)) {
      throw new Error(`Invalid status: ${newStatus}`);
    }
    this._status = newStatus;
  }

  // Map encapsulated fields to standard JSON structure
  public toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      totalAmount: this.totalAmount,
      status: this.status,
      createdAt: this.createdAt,
      items: this.items
    };
  }
}
