import prisma from '../config/db';
import { Cart, MenuItem } from '../domain';

export class CartService {
  
  public async createAndValidateCart(userId: string, itemsPayload: { menuItemId: string, quantity: number }[]): Promise<Cart> {
    const cart = new Cart(userId);

    for (const item of itemsPayload) {
      const dbItem = await prisma.menuItem.findUnique({
        where: { id: item.menuItemId }
      });

      if (!dbItem) {
        throw new Error(`Menu item not found: ${item.menuItemId}`);
      }

      
      const menuItem = new MenuItem(dbItem.id, dbItem.restaurantId, dbItem.name, dbItem.price, dbItem.category);
      
      
      cart.addItem(menuItem, item.quantity);
    }

    return cart;
  }
}
