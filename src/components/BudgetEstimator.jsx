import { useState } from 'react';
import { callGroq } from '../utils/groqApi';

/**
 * BudgetEstimator — AI-powered trip cost breakdown for the Itinerary sidebar.
 */
export default function BudgetEstimator({ destinationName, days, tempo }) {
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tier, setTier] = useState('mid'); // budget | mid | luxury

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await callGroq(
        'You are a travel budget analyst. Provide realistic cost estimates in USD.',
        `Generate a detailed ${days}-day trip budget for ${destinationName} at a ${tier} tier travel style (tempo: ${tempo}). Respond with JSON:
        {
          "currency": "USD",
          "breakdown": [
            { "category": "Accommodation", "perDay": 0, "total": 0 },
            { "category": "Food & Dining", "perDay": 0, "total": 0 },
            { "category": "Transport", "perDay": 0, "total": 0 },
            { "category": "Activities & Entry Fees", "perDay": 0, "total": 0 },
            { "category": "Miscellaneous", "perDay": 0, "total": 0 }
          ],
          "grandTotal": 0,
          "tip": "One practical money-saving tip for this destination"
        }`,
      );
      setBudget(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="budget-estimator">
      <h3 className="sidebar-widget-title">
        <span className="material-symbols-outlined icon-sm">payments</span>
        Smart Budget
      </h3>

      {!budget && !loading && (
        <>
          <div className="budget-tier-selector">
            {['budget', 'mid', 'luxury'].map(t => (
              <button
                key={t}
                className={`budget-tier-btn ${tier === t ? 'active' : ''}`}
                onClick={() => setTier(t)}
              >
                {t === 'budget' ? '💰' : t === 'mid' ? '💳' : '💎'} {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', borderRadius: '16px' }} onClick={generate}>
            Estimate Costs
          </button>
        </>
      )}

      {loading && (
        <div className="widget-loading">
          <div className="widget-spinner"></div>
          <span>Calculating budget...</span>
        </div>
      )}

      {error && <p className="widget-error">{error}</p>}

      {budget && (
        <div className="budget-results">
          <table className="budget-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Per Day</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {budget.breakdown?.map((row, i) => (
                <tr key={i}>
                  <td>{row.category}</td>
                  <td>${row.perDay}</td>
                  <td>${row.total}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td><strong>Grand Total</strong></td>
                <td></td>
                <td><strong>${budget.grandTotal}</strong></td>
              </tr>
            </tfoot>
          </table>
          {budget.tip && (
            <div className="budget-tip">
              <span className="material-symbols-outlined icon-sm">lightbulb</span>
              <p>{budget.tip}</p>
            </div>
          )}
          <button className="btn btn-outline" style={{ width: '100%', marginTop: '1rem', borderRadius: '16px', fontSize: '0.875rem' }} onClick={() => setBudget(null)}>
            Recalculate
          </button>
        </div>
      )}
    </div>
  );
}
