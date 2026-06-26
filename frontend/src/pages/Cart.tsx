import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const Cart: React.FC = () => {
  const { cart, removeFromCart, updateCartQuantity, getCartTotal, addOopLog } = useApp();
  const navigate = useNavigate();

  const handleCheckout = () => {
    addOopLog("Action: Proceeding to Checkout from Cart view.");
    navigate('/checkout');
  };

  const total = getCartTotal();

  if (cart.length === 0) {
    return (
      <div className="container">
        <div className="empty-state">
          <h3>Your Cart is Empty</h3>
          <p>Go to the Restaurants page to add delicious food items to your cart!</p>
          <Link to="/" className="nav-btn" style={{ display: 'inline-block', marginTop: '1rem' }}>
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>COMPOSITION & ENCAPSULATION DEMO</h4>
          <p>The Cart encapsulates mathematical operations. `totalAmount` is calculated dynamically via an encapsulated read-only getter.</p>
        </div>
        <div className="pattern-badge">Composition & Encapsulation</div>
      </div>

      <h2 style={{ marginBottom: '2rem' }}>Shopping Cart</h2>

      <div className="cart-layout">
        <div className="cart-list">
          {cart.map((item) => (
            <div key={item.menuItem.id} className="cart-item">
              <div className="cart-item-info">
                <h4>{item.menuItem.name}</h4>
                <p>₹{item.menuItem.price} each | Category: {item.menuItem.category}</p>
              </div>

              <div className="cart-item-actions">
                <div className="qty-selector">
                  <button 
                    onClick={() => updateCartQuantity(item.menuItem.id, item.quantity - 1)} 
                    className="qty-btn"
                  >
                    -
                  </button>
                  <span className="qty-val">{item.quantity}</span>
                  <button 
                    onClick={() => updateCartQuantity(item.menuItem.id, item.quantity + 1)} 
                    className="qty-btn"
                  >
                    +
                  </button>
                </div>
                
                <div className="cart-item-price">₹{item.menuItem.price * item.quantity}</div>
                
                <button 
                  onClick={() => removeFromCart(item.menuItem.id)} 
                  className="cart-remove-btn"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="summary-card">
          <h3>Cart Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{total}</span>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <span>₹40</span>
          </div>
          <div className="summary-row">
            <span>GST & Restaurant Charges</span>
            <span>₹25</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>₹{total + 40 + 25}</span>
          </div>
          
          <button onClick={handleCheckout} className="summary-btn">
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};
