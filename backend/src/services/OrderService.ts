import prisma from '../config/db';
import { Order, OrderItem } from '../domain';
import { CartService } from './CartService';

export class OrderService {
  private cartService: CartService;

  constructor(cartService: CartService) {
    this.cartService = cartService;
  }

  
  public async createOrder(userId: string, itemsPayload: { menuItemId: string, quantity: number }[]): Promise<Order> {
    if (!itemsPayload || itemsPayload.length === 0) {
      throw new Error("Cannot place an empty order");
    }

    
    
    const cart = await this.cartService.createAndValidateCart(userId, itemsPayload);

    
    const dbOrder = await prisma.order.create({
      data: {
        userId: cart.userId,
        totalAmount: cart.totalAmount,
        status: 'PENDING',
        orderItems: {
          create: cart.getItems().map(item => ({
            menuItemId: item.menuItem.id,
            quantity: item.quantity,
            price: item.menuItem.price
          }))
        }
      },
      include: {
        orderItems: true
      }
    });

    
    const domainItems = dbOrder.orderItems.map(
      oi => new OrderItem(oi.id, oi.menuItemId, oi.quantity, oi.price)
    );

    return new Order(dbOrder.id, dbOrder.userId, domainItems, dbOrder.totalAmount, dbOrder.status, dbOrder.createdAt);
  }

  
  public async getOrderById(orderId: string): Promise<Order | null> {
    const dbOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true }
    });

    if (!dbOrder) return null;

    const domainItems = dbOrder.orderItems.map(
      oi => new OrderItem(oi.id, oi.menuItemId, oi.quantity, oi.price)
    );

    return new Order(dbOrder.id, dbOrder.userId, domainItems, dbOrder.totalAmount, dbOrder.status, dbOrder.createdAt);
  }

  
  public async getOrderHistory(userId: string): Promise<Order[]> {
    const dbOrders = await prisma.order.findMany({
      where: { userId },
      include: { orderItems: true },
      orderBy: { createdAt: 'desc' }
    });

    return dbOrders.map(dbOrder => {
      const domainItems = dbOrder.orderItems.map(
        oi => new OrderItem(oi.id, oi.menuItemId, oi.quantity, oi.price)
      );
      return new Order(dbOrder.id, dbOrder.userId, domainItems, dbOrder.totalAmount, dbOrder.status, dbOrder.createdAt);
    });
  }

  
  public async updateOrderStatus(orderId: string, status: string): Promise<Order> {
    const dbOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true }
    });

    if (!dbOrder) {
      throw new Error("Order not found");
    }

    const domainItems = dbOrder.orderItems.map(
      oi => new OrderItem(oi.id, oi.menuItemId, oi.quantity, oi.price)
    );

    
    const orderDomain = new Order(dbOrder.id, dbOrder.userId, domainItems, dbOrder.totalAmount, dbOrder.status, dbOrder.createdAt);
    
    
    orderDomain.status = status;

    
    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status: orderDomain.status },
      include: { orderItems: true }
    });

    return orderDomain;
  }
}
