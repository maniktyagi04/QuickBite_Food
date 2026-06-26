
export interface ExternalPaymentResponse {
  totalPrice: number;       
  gatewayTxnId: string;
  status: string;           
}


export interface AdaptedPaymentResponse {
  amount: number;           
  transactionId: string;
  paymentStatus: 'COMPLETED' | 'FAILED' | 'PENDING';
}


export class PaymentAdapter {
  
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
      amount: external.totalPrice, 
      transactionId: external.gatewayTxnId,
      paymentStatus: mappedStatus
    };
  }
}
