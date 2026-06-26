import React, { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const PaymentPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { token, backendUrl, clearCart, addOopLog } = useApp();

  const state = location.state as { method: string; details: any; grandTotal: number } || {
    method: 'UPI',
    details: { upiId: 'customer@okaxis' },
    grandTotal: 100
  };

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ type: string; receipt?: string; mapping?: string; msg?: string } | null>(null);

  // Method 1: Local Polymorphic Payment Processing
  const handleLocalPayment = async () => {
    setLoading(true);
    addOopLog(`Action: Initiating Local Polymorphic Payment. Expected Strategy: ${state.method}`);
    
    try {
      const res = await fetch(`${backendUrl}/api/payments/local`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId,
          method: state.method,
          details: state.details
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Payment failed');

      addOopLog(`Polymorphism: Payment processed on backend. Receipt output: "${data.receipt}"`);
      setResult({
        type: 'LOCAL',
        receipt: data.receipt,
        msg: "Order paid successfully using local polymorphic payment strategies!"
      });
      clearCart();
    } catch (err: any) {
      alert(err.message);
      addOopLog(`Payment Error: Local processing failed - ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Method 2: External Gateway Simulation + Adapter Pattern
  const handleExternalPayment = async () => {
    setLoading(true);
    addOopLog("Action: Simulating External Payment Gateway transaction.");

    // Simulate raw, incompatible gateway response
    const mockExternalGatewayResponse = {
      totalPrice: state.grandTotal, // External uses 'totalPrice' instead of 'amount'
      gatewayTxnId: 'TXN_' + Math.floor(Math.random() * 1000000000),
      status: 'SUCCESS'
    };

    addOopLog(`Adapter Pattern: External Gateway returned incompatible payload: ${JSON.stringify(mockExternalGatewayResponse)}`);

    try {
      // Send raw payload to backend external adapter endpoint
      const res = await fetch(`${backendUrl}/api/payments/external`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          orderId,
          method: state.method,
          externalReceipt: mockExternalGatewayResponse
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Adapted payment failed');

      addOopLog(`Adapter Pattern: Backend adapted 'totalPrice: ${mockExternalGatewayResponse.totalPrice}' to 'amount: ${data.payment.amount || state.grandTotal}'`);
      setResult({
        type: 'ADAPTER',
        mapping: `Adapted: totalPrice (${mockExternalGatewayResponse.totalPrice}) ➔ amount (${data.payment.paymentStatus === 'COMPLETED' ? state.grandTotal : 0})\nTxn ID: ${data.payment.id}\nStatus: ${data.payment.paymentStatus}`,
        msg: "Order paid successfully! Payment Adapter translated the third-party payload seamlessly."
      });
      clearCart();
    } catch (err: any) {
      alert(err.message);
      addOopLog(`Payment Error: Adapter processing failed - ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>STRUCTURAL PATTERN & POLYMORPHISM DEMO</h4>
          <p>Test either local Polymorphic billing or the Structural Adapter Pattern translating third-party payloads.</p>
        </div>
        <div className="pattern-badge">Adapter & Polymorphism</div>
      </div>

      <div className="auth-wrapper" style={{ maxWidth: '650px', textAlign: 'center' }}>
        <h2>Complete Payment Simulation</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Order Reference ID: {orderId}</p>

        <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', textAlign: 'left', marginBottom: '2.5rem' }}>
          <h4 style={{ marginBottom: '0.8rem', color: 'var(--secondary)' }}>Transaction Breakdown</h4>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Selected Strategy:</span>
            <strong>{state.method}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
            <span>Amount:</span>
            <strong>₹{state.grandTotal}</strong>
          </div>
          {state.method === 'UPI' && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>UPI Virtual Address:</span>
              <strong>{state.details?.upiId}</strong>
            </div>
          )}
          {state.method === 'CARD' && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Card Masked:</span>
              <strong>************{state.details?.cardNumber?.slice(-4)}</strong>
            </div>
          )}
        </div>

        {!result ? (
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button 
              onClick={handleLocalPayment} 
              className="nav-btn" 
              style={{ flex: 1, minWidth: '220px', padding: '1.2rem 1rem' }}
              disabled={loading}
            >
              🔄 Run Polymorphic Pay<br/>
              <span style={{ fontSize: '0.75rem', opacity: 0.9, fontWeight: 500 }}>(Method Strategy: {state.method})</span>
            </button>

            <button 
              onClick={handleExternalPayment} 
              className="nav-btn-outline" 
              style={{ flex: 1, minWidth: '220px', padding: '1.2rem 1rem', borderWidth: '2px' }}
              disabled={loading}
            >
              🔌 Run Payment Adapter<br/>
              <span style={{ fontSize: '0.75rem', opacity: 0.9, fontWeight: 600 }}>(Translates External Gateway response)</span>
            </button>
          </div>
        ) : (
          <div style={{ padding: '1.5rem', background: 'rgba(16, 185, 129, 0.08)', border: '2px solid var(--success)', borderRadius: 'var(--radius)', textAlign: 'left', marginBottom: '2.5rem' }}>
            <h4 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>✓ Payment Successful</h4>
            <p style={{ fontWeight: 600, marginBottom: '1rem', fontSize: '0.95rem' }}>{result.msg}</p>
            
            {result.receipt && (
              <div style={{ fontStyle: 'italic', background: 'white', padding: '0.8rem', borderRadius: '4px', borderLeft: '4px solid var(--primary)', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                "{result.receipt}"
              </div>
            )}

            {result.mapping && (
              <pre style={{ background: '#0f172a', color: '#38bdf8', padding: '0.8rem', borderRadius: '4px', fontSize: '0.8rem', overflowX: 'auto' }}>
                {result.mapping}
              </pre>
            )}

            <button 
              onClick={() => navigate('/history')} 
              className="nav-btn" 
              style={{ display: 'block', marginTop: '1.5rem', width: '100%' }}
            >
              View Order History
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
