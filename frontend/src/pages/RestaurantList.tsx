import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

interface RestaurantData {
  id: string;
  name: string;
  address: string;
  rating: number;
}

export const RestaurantList: React.FC = () => {
  const { backendUrl, token, addOopLog } = useApp();
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const headers: HeadersInit = { 'Content-Type': 'application/json' };
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        
        const res = await fetch(`${backendUrl}/api/restaurants`, { headers });
        if (!res.ok) throw new Error('Failed to load restaurants');
        const data = await res.json();
        
        setRestaurants(data);
        addOopLog(`Composition: Loaded ${data.length} Restaurant entities containing MenuItems from DB.`);
      } catch (err: any) {
        setError(err.message || 'Error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [backendUrl, token]);

  if (loading) return <div className="container"><h3>Loading Restaurants...</h3></div>;
  if (error) return <div className="container"><h3>Error: {error}</h3></div>;

  return (
    <div className="container">
      <div className="academic-banner">
        <div className="academic-title">
          <h4>COMPOSITION DEMO</h4>
          <p>A Restaurant holds a composed array of MenuItem objects. Loading a restaurant populates its internal items.</p>
        </div>
        <div className="pattern-badge">Composition (Has-A)</div>
      </div>

      <h2 style={{ marginBottom: '2rem' }}>Browse Restaurants</h2>

      <div className="restaurant-grid">
        {restaurants.map((restaurant) => (
          <div key={restaurant.id} className="restaurant-card">
            <div className="restaurant-img-placeholder">
              {restaurant.name.includes('Pizza') ? '🍕' : restaurant.name.includes('Burger') ? '🍔' : '🥗'}
              <div className="restaurant-rating-badge">
                <span>★</span> {restaurant.rating.toFixed(1)}
              </div>
            </div>
            <div className="restaurant-info">
              <h3>{restaurant.name}</h3>
              <p>{restaurant.address}</p>
              <button 
                onClick={() => {
                  addOopLog(`Action: View Menu selected for Restaurant ID ${restaurant.id}`);
                  navigate(`/restaurant/${restaurant.id}`);
                }} 
                className="restaurant-card-btn"
              >
                View Menu
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
