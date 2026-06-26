/**
 * Interface representing raw payment transaction responses from a third-party gateway.
 */
export interface ExternalPaymentResponse {
  totalPrice: number;       // External gateway uses 'totalPrice' instead of 'amount'
  gatewayTxnId: string;
  status: string;           // E.g., 'SUCCESS', 'FAIL', 'PENDING'
}

/**
 * Interface representing the formatted transaction data expected by the QuickBite payment service.
 */
export interface AdaptedPaymentResponse {
  amount: number;           // Adapted from 'totalPrice'
  transactionId: string;
  paymentStatus: 'COMPLETED' | 'FAILED' | 'PENDING';
}

/**
 * PaymentAdapter Class (Adapter Pattern)
 * Translates third-party gateway response structures into the unified internal format.
 */
export class PaymentAdapter {
  /**
   * Adapt external payment response to internal payment response format.
   */
  public adapt(external: ExternalPaymentResponse): AdaptedPaymentResponse {
    let mappedStatus: 'COMPLETED' | 'FAILED' | 'PENDING';

    switch (external.status.toUpperCase()) {
      case 'SUCCESS':
        mappedStatus = 'COMPLETED';
        break;
      case 'FAIL':
      case 'FAILED':
        mappedStatus = 'FAILED';
        break;
      default:
        mappedStatus = 'PENDING';
    }

    return {
      amount: external.totalPrice, // Structural mapping: totalPrice -> amount
      transactionId: external.gatewayTxnId,
      paymentStatus: mappedStatus
    };
  }
}
