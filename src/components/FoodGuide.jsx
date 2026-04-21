import { useState } from 'react';
import { callGroq } from '../utils/groqApi';

/**
 * FoodGuide — AI-powered "What Should I Eat?" widget for the itinerary sidebar.
 */
export default function FoodGuide({ destinationName }) {
  const [dishes, setDishes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await callGroq(
        'You are a food and culture expert. Recommend authentic local cuisine.',
        `Recommend 5 must-try local dishes for a traveler visiting ${destinationName}. Include what makes each special. Respond with JSON:
        {
          "dishes": [
            {
              "name": "Dish name",
              "emoji": "🍜",
              "description": "One sentence about what makes it special",
              "where": "Best place/type of place to try it"
            }
          ]
        }`,
      );
      setDishes(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="food-guide">
      <h3 className="sidebar-widget-title">
        <span className="material-symbols-outlined icon-sm">restaurant</span>
        What Should I Eat?
      </h3>

      {!dishes && !loading && (
        <button className="btn btn-primary" style={{ width: '100%', borderRadius: '16px' }} onClick={generate}>
          Discover Local Cuisine
        </button>
      )}

      {loading && (
        <div className="widget-loading">
          <div className="widget-spinner"></div>
          <span>Tasting the local flavors...</span>
        </div>
      )}

      {error && <p className="widget-error">{error}</p>}

      {dishes && (
        <div className="food-cards">
          {dishes.dishes?.map((dish, i) => (
            <div key={i} className="food-card">
              <div className="food-card-header">
                <span className="food-emoji">{dish.emoji}</span>
                <h4 className="food-name">{dish.name}</h4>
              </div>
              <p className="food-desc">{dish.description}</p>
              <span className="food-where">
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>location_on</span>
                {dish.where}
              </span>
            </div>
          ))}
          <button className="btn btn-outline" style={{ width: '100%', borderRadius: '16px', marginTop: '0.5rem', fontSize: '0.875rem' }} onClick={generate}>
            <span className="material-symbols-outlined icon-sm">shuffle</span>
            Shuffle Dishes
          </button>
        </div>
      )}
    </div>
  );
}
