export class MenuItem {
  public id: string;
  public restaurantId: string;
  public name: string;
  public price: number;
  public category: string;

  constructor(id: string, restaurantId: string, name: string, price: number, category: string) {
    this.id = id;
    this.restaurantId = restaurantId;
    this.name = name;
    this.price = price;
    this.category = category;
  }
}

export class Restaurant {
  public id: string;
  public name: string;
  public address: string;
  public rating: number;
  private _menuItems: MenuItem[]; // Composition: Owned and managed list of MenuItems

  constructor(id: string, name: string, address: string, rating: number, menuItems: MenuItem[] = []) {
    this.id = id;
    this.name = name;
    this.address = address;
    this.rating = rating;
    this._menuItems = menuItems;
  }

  // Encapsulated access to composition elements
  public get menuItems(): MenuItem[] {
    return [...this._menuItems];
  }

  public addMenuItem(item: MenuItem): void {
    if (item.restaurantId !== this.id) {
      throw new Error("MenuItem does not belong to this restaurant.");
    }
    this._menuItems.push(item);
  }

  public removeMenuItem(itemId: string): void {
    this._menuItems = this._menuItems.filter(item => item.id !== itemId);
  }

  // Ensure JSON serialization maps getters and hides raw fields
  public toJSON() {
    return {
      id: this.id,
      name: this.name,
      address: this.address,
      rating: this.rating,
      menuItems: this.menuItems // maps the getter to JSON
    };
  }
}
