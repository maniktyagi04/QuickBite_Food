import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const Checkout: React.FC = () => {
  const { cart, token, backendUrl, getCartTotal, addOopLog } = useApp();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState('123 Elm St, Foodville');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  
  // Payment Details
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [cardNumber, setCardNumber] = useState('4321 5678 9012 3456');
  const [expiry, setExpiry] = useState('12/29');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cartTotal = getCartTotal();
  const grandTotal = cartTotal + 40 + 25; // items + delivery + taxes

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (cart.length === 0) {
      setError("Your cart is empty");
      setLoading(false);
      return;
    }

    try {
      addOopLog("Action: Placing Order on backend (triggering OrderService.createOrder)");
      
      const itemsPayload = cart.map(item => ({
        menuItemId: item.menuItem.id,
        quantity: item.quantity
      }));

      // Call API to create order
      const res = await fetch(`${backendUrl}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ items: itemsPayload })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to place order');

      addOopLog(`OOP Instantiation: Composed Order ID ${data.order.id} containing ${data.order.items.length} OrderItem items.`);
      
      // Redirect to Payment simulation passing the payment details
      const stateDetails = paymentMethod === 'UPI' 
        ? { upiId } 
        : paymentMethod === 'CARD' 
          ? { cardNumber, expiry } 
          : {};

      navigate(`/payment/${data.order.id}`, {
        state: {
          method: paymentMethod,
          details: stateDetails,
          grandTotal
        }
      });
    } catch (err: any) {
      setError(err.message || 'Failed to checkout');
      addOopLog(`Order Error: Placement failed - ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>DEPENDENCY INVERSION & STRATEGY DEMO</h4>
          <p>Placing an order triggers DB storage. Paying utilizes the PaymentMethod strategy interface dynamically.</p>
        </div>
        <div className="pattern-badge">Strategy & DIP</div>
      </div>

      <h2 style={{ marginBottom: '2rem' }}>Checkout</h2>

      {error && (
        <div style={{ color: 'var(--error)', background: 'rgba(239, 68, 68, 0.1)', padding: '0.8rem', borderRadius: 'var(--radius)', marginBottom: '1.5rem', fontWeight: 600 }}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="cart-layout">
        <div className="cart-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
          <div>
            <h3 style={{ marginBottom: '1rem' }}>1. Delivery Details</h3>
            <div className="form-group">
              <label>Delivery Address</label>
              <input
                type="text"
                className="form-control"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: '1rem' }}>2. Payment Selection (Polymorphism)</h3>
            <div className="payment-selector">
              <div 
                className={`payment-option ${paymentMethod === 'UPI' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('UPI')}
              >
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'UPI'} 
                  readOnly 
                />
                <div>
                  <h4>UPI (Unified Payments Interface)</h4>
                  <p>Pay instantly using virtual address</p>
                </div>
              </div>

              {paymentMethod === 'UPI' && (
                <div style={{ paddingLeft: '2.5rem', marginBottom: '1rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Enter VPA / UPI ID</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="user@okaxis"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    style={{ marginTop: '0.4rem' }}
                  />
                </div>
              )}

              <div 
                className={`payment-option ${paymentMethod === 'CARD' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('CARD')}
              >
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'CARD'} 
                  readOnly 
                />
                <div>
                  <h4>Debit / Credit Card</h4>
                  <p>Secure payment via VISA, Mastercard, etc.</p>
                </div>
              </div>

              {paymentMethod === 'CARD' && (
                <div style={{ paddingLeft: '2.5rem', marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
                  <div style={{ flex: 2 }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Card Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      style={{ marginTop: '0.4rem' }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Expiry (MM/YY)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      style={{ marginTop: '0.4rem' }}
                    />
                  </div>
                </div>
              )}

              <div 
                className={`payment-option ${paymentMethod === 'COD' ? 'active' : ''}`}
                onClick={() => setPaymentMethod('COD')}
              >
                <input 
                  type="radio" 
                  name="payment" 
                  checked={paymentMethod === 'COD'} 
                  readOnly 
                />
                <div>
                  <h4>Cash On Delivery (COD)</h4>
                  <p>Pay cash or scan QR when order arrives</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="summary-card">
          <h3>Order Review</h3>
          <div style={{ maxHeight: '180px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
            {cart.map(ci => (
              <div key={ci.menuItem.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.6rem', color: 'rgba(255,255,255,0.7)' }}>
                <span>{ci.menuItem.name} (x{ci.quantity})</span>
                <span>₹{ci.menuItem.price * ci.quantity}</span>
              </div>
            ))}
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{cartTotal}</span>
          </div>
          <div className="summary-row">
            <span>Delivery + Taxes</span>
            <span>₹65</span>
          </div>
          <div className="summary-total">
            <span>Total to Pay</span>
            <span>₹{grandTotal}</span>
          </div>
          
          <button type="submit" className="summary-btn" disabled={loading}>
            {loading ? 'Processing Order...' : 'Place Order & Pay'}
          </button>
        </div>
      </form>
    </div>
  );
};
