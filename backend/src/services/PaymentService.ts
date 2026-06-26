import prisma from '../config/db';
import { PaymentMethod, Payment } from '../domain';
import { PaymentAdapter, ExternalPaymentResponse } from '../adapters/PaymentAdapter';

export class PaymentService {
  private paymentAdapter: PaymentAdapter;

  constructor(paymentAdapter: PaymentAdapter) {
    this.paymentAdapter = paymentAdapter;
  }

  
  public async processLocalPayment(orderId: string, amount: number, paymentMethod: PaymentMethod, methodLabel: string): Promise<string> {
    
    const payReceipt = paymentMethod.pay(amount);

    
    await prisma.payment.create({
      data: {
        orderId,
        paymentMethod: methodLabel,
        paymentStatus: 'COMPLETED'
      }
    });

    
    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID' }
    });

    return payReceipt;
  }

  
  public async processExternalReceipt(orderId: string, methodLabel: string, externalReceipt: ExternalPaymentResponse): Promise<Payment> {
    
    const adaptedResponse = this.paymentAdapter.adapt(externalReceipt);

    
    const dbPayment = await prisma.payment.create({
      data: {
        id: adaptedResponse.transactionId,
        orderId,
        paymentMethod: methodLabel,
        paymentStatus: adaptedResponse.paymentStatus
      }
    });

    
    const newOrderStatus = adaptedResponse.paymentStatus === 'COMPLETED' ? 'PAID' : 'CANCELLED';
    await prisma.order.update({
      where: { id: orderId },
      data: { status: newOrderStatus }
    });

    
    return new Payment(dbPayment.id, dbPayment.orderId, dbPayment.paymentMethod, dbPayment.paymentStatus);
  }
}
