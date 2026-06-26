import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp, type MenuItem } from '../context/AppContext';

interface RestaurantDetails {
  id: string;
  name: string;
  address: string;
  rating: number;
  menuItems: MenuItem[];
}

export const RestaurantMenu: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { backendUrl, token, user, addToCart, addOopLog } = useApp();
  
  const [restaurant, setRestaurant] = useState<RestaurantDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Admin form state
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [adminMsg, setAdminMsg] = useState<string | null>(null);

  const fetchRestaurantDetails = async () => {
    try {
      setLoading(true);
      const headers: HeadersInit = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${backendUrl}/api/restaurants/${id}`, { headers });
      if (!res.ok) throw new Error('Restaurant details failed to load');
      const data = await res.json();
      
      setRestaurant(data);
      addOopLog(`Composition: Instantiated Restaurant domain model containing ${data.menuItems.length} MenuItem items.`);
    } catch (err: any) {
      setError(err.message || 'Error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchRestaurantDetails();
  }, [id, backendUrl, token]);

  const handleAdminAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminMsg(null);

    if (!name || !price || !category) {
      alert("Please fill all fields");
      return;
    }

    try {
      addOopLog(`Action: Admin attempting AdminActions.addMenuItem to Restaurant ${restaurant?.name}`);
      const res = await fetch(`${backendUrl}/api/restaurants/${id}/menu`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, price: Number(price), category })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add menu item');

      setAdminMsg(`🎉 Menu Item "${data.menuItem.name}" added successfully!`);
      setName('');
      setPrice('');
      setCategory('');
      
      // Reload details to show newly added item
      fetchRestaurantDetails();
    } catch (err: any) {
      setAdminMsg(`❌ Error: ${err.message}`);
    }
  };

  if (loading) return <div className="container"><h3>Loading Restaurant Menu...</h3></div>;
  if (error || !restaurant) return <div className="container"><h3>Error: {error || 'Restaurant not found'}</h3></div>;

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>INTERFACE SEGREGATION (ISP) DEMO</h4>
          <p>
            {user?.role === 'ADMIN' 
              ? "LoggedIn as ADMIN. ISP exposes AdminActions: addMenuItem() to insert items into restaurant menu composition." 
              : "LoggedIn as CUSTOMER. ISP exposes CustomerActions: viewRestaurants() and addToCart()."}
          </p>
        </div>
        <div className="pattern-badge">Interface Segregation</div>
      </div>

      <div className="restaurant-detail-header">
        <div className="restaurant-detail-meta">
          <h1>{restaurant.name}</h1>
          <p>📍 {restaurant.address}</p>
        </div>
        <div className="restaurant-detail-rating">
          <h2>★ {restaurant.rating.toFixed(1)}</h2>
          <p>Rating</p>
        </div>
      </div>

      {user?.role === 'ADMIN' && (
        <div className="admin-add-item-panel">
          <h3>➕ Admin Panel: Add Menu Item (AdminActions)</h3>
          {adminMsg && <p style={{ fontWeight: 'bold', margin: '0.5rem 0', color: adminMsg.includes('Error') ? 'var(--error)' : 'var(--success)' }}>{adminMsg}</p>}
          <form onSubmit={handleAdminAddSubmit} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <input
              type="text"
              placeholder="Item Name (e.g. Garlic Toast)"
              className="form-control"
              style={{ flex: 2, minWidth: '200px' }}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Price (₹)"
              className="form-control"
              style={{ flex: 1, minWidth: '100px' }}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Category (e.g. Sides)"
              className="form-control"
              style={{ flex: 1, minWidth: '120px' }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
            <button type="submit" className="nav-btn" style={{ padding: '0.8rem 2rem' }}>
              Add Item
            </button>
          </form>
        </div>
      )}

      <h2 style={{ marginBottom: '1.5rem' }}>Menu Card</h2>
      
      {restaurant.menuItems.length === 0 ? (
        <div className="empty-state">
          <p>No food items available in this menu yet.</p>
        </div>
      ) : (
        <div className="menu-grid">
          {restaurant.menuItems.map((item) => (
            <div key={item.id} className="menu-item-card">
              <div className="menu-item-details">
                <h4>{item.name}</h4>
                <span>{item.category}</span>
              </div>
              <div className="menu-item-actions">
                <div className="menu-item-price">₹{item.price}</div>
                {user?.role === 'CUSTOMER' && (
                  <button 
                    onClick={() => {
                      addToCart(item, 1);
                      alert(`Added ${item.name} to cart!`);
                    }} 
                    className="add-cart-btn"
                  >
                    Add To Cart
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
