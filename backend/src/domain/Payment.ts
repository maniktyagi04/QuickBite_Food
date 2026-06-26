import { PaymentMethod } from './interfaces';

// Entity class matching the database representation
export class Payment {
  public id: string;
  public orderId: string;
  public paymentMethod: string;
  private _paymentStatus: string; // Encapsulated private field

  constructor(id: string, orderId: string, paymentMethod: string, paymentStatus: string) {
    this.id = id;
    this.orderId = orderId;
    this.paymentMethod = paymentMethod;
    this._paymentStatus = paymentStatus;
  }

  public get paymentStatus(): string {
    return this._paymentStatus;
  }

  public set paymentStatus(status: string) {
    const validStatuses = ['PENDING', 'COMPLETED', 'FAILED'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid payment status: ${status}`);
    }
    this._paymentStatus = status;
  }

  public toJSON() {
    return {
      id: this.id,
      orderId: this.orderId,
      paymentMethod: this.paymentMethod,
      paymentStatus: this.paymentStatus
    };
  }
}

// Polymorphic payment method classes
export class UpiPayment implements PaymentMethod {
  public upiId: string;

  constructor(upiId: string) {
    this.upiId = upiId;
  }

  public pay(amount: number): string {
    return `Paid ₹${amount} via UPI (ID: ${this.upiId})`;
  }
}

export class CardPayment implements PaymentMethod {
  public cardNumber: string;
  public expiry: string;

  constructor(cardNumber: string, expiry: string) {
    this.cardNumber = cardNumber.replace(/\d(?=\d{4})/g, "*"); // Mask card
    this.expiry = expiry;
  }

  public pay(amount: number): string {
    return `Paid ₹${amount} via Card (Number: ${this.cardNumber})`;
  }
}

export class CashPayment implements PaymentMethod {
  public pay(amount: number): string {
    return `Cash On Delivery selected for ₹${amount}. Payment collected upon handover.`;
  }
}

// Open-Closed Principle Demonstrator: New payment method can be added as a separate class
export class NetBankingPayment implements PaymentMethod {
  public bankName: string;

  constructor(bankName: string) {
    this.bankName = bankName;
  }

  public pay(amount: number): string {
    return `Paid ₹${amount} via NetBanking (Bank: ${this.bankName})`;
  }
}
