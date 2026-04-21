import { useState } from 'react';
import { callGroq } from '../utils/groqApi';

/**
 * PackingList — AI-generated categorised packing checklist modal.
 */
export default function PackingList({ destinationName, days, tempo }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [checked, setChecked] = useState({});

  const generate = async () => {
    setOpen(true);
    if (list) return; // already generated
    setLoading(true);
    setError(null);
    try {
      const data = await callGroq(
        'You are a travel packing expert. Provide practical, destination-aware packing lists.',
        `Generate a smart packing list for a ${days}-day trip to ${destinationName} with a ${tempo} travel pace. Consider the likely climate and culture. Respond with JSON:
        {
          "categories": [
            {
              "name": "Clothing",
              "icon": "checkroom",
              "items": ["item 1", "item 2"]
            },
            {
              "name": "Tech & Gadgets",
              "icon": "devices",
              "items": ["item 1"]
            },
            {
              "name": "Documents",
              "icon": "badge",
              "items": ["item 1"]
            },
            {
              "name": "Toiletries",
              "icon": "sanitizer",
              "items": ["item 1"]
            },
            {
              "name": "Miscellaneous",
              "icon": "backpack",
              "items": ["item 1"]
            }
          ]
        }`,
      );
      setList(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (catIdx, itemIdx) => {
    const key = `${catIdx}-${itemIdx}`;
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const totalItems = list?.categories?.reduce((acc, c) => acc + c.items.length, 0) || 0;
  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <>
      <button
        className="btn btn-outline packing-trigger"
        onClick={generate}
        style={{ borderRadius: '16px', fontSize: '0.875rem' }}
      >
        <span className="material-symbols-outlined icon-sm">luggage</span>
        Packing List
      </button>

      {open && (
        <div className="packing-overlay" onClick={() => setOpen(false)}>
          <div className="packing-modal" onClick={(e) => e.stopPropagation()}>
            <div className="packing-header">
              <div>
                <h2 className="packing-title">🧳 Packing List</h2>
                <p className="packing-subtitle">{destinationName} · {days} days</p>
              </div>
              <button className="packing-close" onClick={() => setOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {totalItems > 0 && (
              <div className="packing-progress">
                <div className="packing-progress-bar" style={{ width: `${(checkedCount / totalItems) * 100}%` }}></div>
                <span className="packing-progress-text">{checkedCount}/{totalItems} packed</span>
              </div>
            )}

            {loading && (
              <div className="widget-loading" style={{ padding: '3rem 0' }}>
                <div className="widget-spinner"></div>
                <span>Generating your packing list...</span>
              </div>
            )}

            {error && <p className="widget-error">{error}</p>}

            {list && (
              <div className="packing-categories">
                {list.categories?.map((cat, catIdx) => (
                  <div key={catIdx} className="packing-category">
                    <h4 className="packing-cat-title">
                      <span className="material-symbols-outlined icon-sm">{cat.icon}</span>
                      {cat.name}
                    </h4>
                    <ul className="packing-items">
                      {cat.items?.map((item, itemIdx) => {
                        const key = `${catIdx}-${itemIdx}`;
                        return (
                          <li key={itemIdx} className={`packing-item ${checked[key] ? 'packed' : ''}`} onClick={() => toggleItem(catIdx, itemIdx)}>
                            <span className={`packing-checkbox ${checked[key] ? 'checked' : ''}`}>
                              {checked[key] && <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>check</span>}
                            </span>
                            <span>{item}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
