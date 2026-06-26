import { Router, Response } from 'express';
import { OrderService } from '../services/OrderService';
import { CartService } from '../services/CartService';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const cartService = new CartService();
const orderService = new OrderService(cartService);

// Place order
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const { items } = req.body; // Array of { menuItemId, quantity }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order items are required." });
    }

    const order = await orderService.createOrder(req.user.id, items);
    res.status(201).json({
      message: "Order placed successfully",
      order: {
        id: order.id,
        userId: order.userId,
        totalAmount: order.totalAmount,
        status: order.status,
        createdAt: order.createdAt,
        items: order.items
      }
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// View order history
router.get('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const history = await orderService.getOrderHistory(req.user.id);
    res.json(history);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// View order details
router.get('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    const order = await orderService.getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Security check: Only allow customer who placed it, or an admin
    if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: "Access denied." });
    }

    res.json({
      id: order.id,
      userId: order.userId,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      items: order.items
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
