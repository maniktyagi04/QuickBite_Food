import prisma from '../config/db';
import { Restaurant, MenuItem } from '../domain';

export class RestaurantService {
  /**
   * Retrieves all restaurants from the database.
   */
  public async getRestaurants(): Promise<Restaurant[]> {
    const dbRestaurants = await prisma.restaurant.findMany({
      include: { menuItems: true }
    });

    return dbRestaurants.map(r => {
      const items = r.menuItems.map(item => new MenuItem(item.id, item.restaurantId, item.name, item.price, item.category));
      return new Restaurant(r.id, r.name, r.address, r.rating, items);
    });
  }

  /**
   * Retrieves a single restaurant with its menu composition.
   */
  public async getRestaurantById(id: string): Promise<Restaurant | null> {
    const r = await prisma.restaurant.findUnique({
      where: { id },
      include: { menuItems: true }
    });

    if (!r) return null;

    const items = r.menuItems.map(item => new MenuItem(item.id, item.restaurantId, item.name, item.price, item.category));
    return new Restaurant(r.id, r.name, r.address, r.rating, items);
  }

  /**
   * Admin Action: Adds a menu item to a restaurant.
   */
  public async addMenuItem(restaurantId: string, name: string, price: number, category: string): Promise<MenuItem> {
    const restaurantDb = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: { menuItems: true }
    });

    if (!restaurantDb) {
      throw new Error("Restaurant not found");
    }

    // Map to domain to perform domain logic check
    const items = restaurantDb.menuItems.map(item => new MenuItem(item.id, item.restaurantId, item.name, item.price, item.category));
    const restaurantDomain = new Restaurant(restaurantDb.id, restaurantDb.name, restaurantDb.address, restaurantDb.rating, items);

    // Create item
    const newItemId = Math.random().toString(36).substring(7);
    const itemDomain = new MenuItem(newItemId, restaurantId, name, price, category);

    // Domain operation (Composition verification)
    restaurantDomain.addMenuItem(itemDomain);

    // Save to database
    const dbItem = await prisma.menuItem.create({
      data: {
        id: itemDomain.id,
        restaurantId: itemDomain.restaurantId,
        name: itemDomain.name,
        price: itemDomain.price,
        category: itemDomain.category
      }
    });

    return new MenuItem(dbItem.id, dbItem.restaurantId, dbItem.name, dbItem.price, dbItem.category);
  }
}
