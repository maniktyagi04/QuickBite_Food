import prisma from '../config/db';
import { PaymentMethod, Payment } from '../domain';
import { PaymentAdapter, ExternalPaymentResponse } from '../adapters/PaymentAdapter';

export class PaymentService {
  private paymentAdapter: PaymentAdapter;

  constructor(paymentAdapter: PaymentAdapter) {
    this.paymentAdapter = paymentAdapter;
  }

  /**
   * Processes a local payment. Shows Dependency Inversion (DIP)
   * by expecting a 'PaymentMethod' abstraction instead of a concrete class.
   */
  public async processLocalPayment(orderId: string, amount: number, paymentMethod: PaymentMethod, methodLabel: string): Promise<string> {
    // 1. Invoke pay polymorphism
    const payReceipt = paymentMethod.pay(amount);

    // 2. Save payment details in database
    await prisma.payment.create({
      data: {
        orderId,
        paymentMethod: methodLabel,
        paymentStatus: 'COMPLETED'
      }
    });

    // 3. Update order status
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID' }
    });

    return payReceipt;
  }

  /**
   * Handles payment receipt received from a simulated third-party gateway.
   * Leverages the Adapter pattern to convert the response into the internal format.
   */
  public async processExternalReceipt(orderId: string, methodLabel: string, externalReceipt: ExternalPaymentResponse): Promise<Payment> {
    // 1. Adapt external gateway data
    const adaptedResponse = this.paymentAdapter.adapt(externalReceipt);

    // 2. Persist payment record
    const dbPayment = await prisma.payment.create({
      data: {
        id: adaptedResponse.transactionId,
        orderId,
        paymentMethod: methodLabel,
        paymentStatus: adaptedResponse.paymentStatus
      }
    });

    // 3. Update order status based on payment outcome
    const newOrderStatus = adaptedResponse.paymentStatus === 'COMPLETED' ? 'PAID' : 'CANCELLED';
    await prisma.order.update({
      where: { id: orderId },
      data: { status: newOrderStatus }
    });

    // 4. Return domain entity
    return new Payment(dbPayment.id, dbPayment.orderId, dbPayment.paymentMethod, dbPayment.paymentStatus);
  }
}
