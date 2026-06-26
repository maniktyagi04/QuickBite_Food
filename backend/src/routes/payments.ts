import { Router, Response } from 'express';
import { PaymentService } from '../services/PaymentService';
import { PaymentAdapter } from '../adapters/PaymentAdapter';
import { OrderService } from '../services/OrderService';
import { CartService } from '../services/CartService';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';
import { UpiPayment, CardPayment, CashPayment } from '../domain';

const router = Router();
const paymentAdapter = new PaymentAdapter();
const paymentService = new PaymentService(paymentAdapter);

const cartService = new CartService();
const orderService = new OrderService(cartService);

// 1. Local polymorphic payment processing
router.post('/local', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { orderId, method, details } = req.body; // details = { upiId } or { cardNumber, expiry } or {}
    if (!orderId || !method) {
      return res.status(400).json({ error: "Missing orderId or payment method." });
    }

    const order = await orderService.getOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    let paymentMethodInstance;

    switch (method.toUpperCase()) {
      case 'UPI':
        if (!details?.upiId) return res.status(400).json({ error: "upiId details required for UPI payment." });
        paymentMethodInstance = new UpiPayment(details.upiId);
        break;
      case 'CARD':
        if (!details?.cardNumber || !details?.expiry) {
          return res.status(400).json({ error: "cardNumber and expiry required for Card payment." });
        }
        paymentMethodInstance = new CardPayment(details.cardNumber, details.expiry);
        break;
      case 'COD':
        paymentMethodInstance = new CashPayment();
        break;
      default:
        return res.status(400).json({ error: `Unsupported payment method: ${method}` });
    }

    // Process using Service
    const receiptMessage = await paymentService.processLocalPayment(
      order.id,
      order.totalAmount,
      paymentMethodInstance,
      method.toUpperCase()
    );

    res.json({
      message: "Payment processed successfully",
      receipt: receiptMessage,
      paymentStatus: 'COMPLETED'
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 2. External Adapted Gateway payment processing (Adapter Pattern)
router.post('/external', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { orderId, method, externalReceipt } = req.body; 
    // externalReceipt = { totalPrice, gatewayTxnId, status }
    if (!orderId || !method || !externalReceipt) {
      return res.status(400).json({ error: "Missing orderId, method, or externalReceipt payload." });
    }

    const paymentDomain = await paymentService.processExternalReceipt(orderId, method.toUpperCase(), externalReceipt);

    res.json({
      message: `External payment integrated via Adapter. Internal Status: ${paymentDomain.paymentStatus}`,
      payment: {
        id: paymentDomain.id,
        orderId: paymentDomain.orderId,
        paymentMethod: paymentDomain.paymentMethod,
        paymentStatus: paymentDomain.paymentStatus
      }
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
