import React, { useEffect, useState } from 'react';
import { useApp, type Order } from '../context/AppContext';

export const OrderHistory: React.FC = () => {
  const { backendUrl, token, addOopLog } = useApp();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${backendUrl}/api/orders`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });

        if (!res.ok) throw new Error('Failed to fetch order history');
        const data = await res.json();
        
        setOrders(data);
        addOopLog(`Composition: Instantiated list of ${data.length} Order models with composed OrderItems.`);
      } catch (err: any) {
        setError(err.message || 'Error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [backendUrl, token]);

  if (loading) return <div className="container"><h3>Loading Order History...</h3></div>;
  if (error) return <div className="container"><h3>Error: {error}</h3></div>;

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>COMPOSITION & OOP DESIGN DEMO</h4>
          <p>Order history displays active Order objects. Each Order owns its composed list of OrderItem structures.</p>
        </div>
        <div className="pattern-badge">Composition (Contains-A)</div>
      </div>

      <h2 style={{ marginBottom: '2rem' }}>Your Orders</h2>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No Orders Found</h3>
          <p>You haven't placed any orders yet. Head over to the restaurant page and order some food!</p>
        </div>
      ) : (
        <div className="order-history-list">
          {orders.map((order) => (
            <div key={order.id} className="order-history-card">
              <div className="order-history-card-header">
                <div>
                  <h3>Order #{order.id.slice(0, 8).toUpperCase()}</h3>
                  <span>Ordered on: {new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <span className={`order-status-badge ${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div style={{ marginBottom: '1.2rem' }}>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Composed Items:</h4>
                <ul className="order-history-items">
                  {order.items.map((item) => (
                    <li key={item.id} className="order-history-item">
                      <span>Item ID: {item.menuItemId} (x{item.quantity})</span>
                      <strong>₹{item.price * item.quantity}</strong>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="order-history-card-footer">
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Reference ID: {order.id}</span>
                </div>
                <div className="order-history-total">
                  Total Amount: ₹{order.totalAmount}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
