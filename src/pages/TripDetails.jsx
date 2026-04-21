import { useState, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { destinations as dataDict } from '../data/destinations.js';
import DestinationStory from '../components/DestinationStory.jsx';
import DatePicker from '../components/DatePicker.jsx';

// Helper to format date as YYYY-MM-DD for input value
function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Date-based duration state
  const today = new Date();
  const defaultEnd = new Date(today);
  defaultEnd.setDate(defaultEnd.getDate() + 3);

  const [startDate, setStartDate] = useState(toDateString(today));
  const [endDate, setEndDate] = useState(toDateString(defaultEnd));

  // Compute days from date range
  const days = useMemo(() => {
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
  }, [startDate, endDate]);

  // State for configuration
  const [tempo, setTempo] = useState('Balanced');
  const [focus, setFocus] = useState('Overall');

  // Find destination or use fallback
  const allDestinations = dataDict ? Object.values(dataDict).flat() : [];
  const stateDest = location.state?.destination;
  const dest = stateDest || allDestinations.find(d => d.id === id) || { 
      name: id, 
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1920&q=80',
      description: 'A beautiful destination waiting to be explored.',
      category: 'cities'
  };

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    // If start date is after end date, push end date forward
    if (new Date(newStart) >= new Date(endDate)) {
      const next = new Date(newStart + 'T00:00:00');
      next.setDate(next.getDate() + 1);
      setEndDate(toDateString(next));
    }
  };

  const handleEndDateChange = (e) => {
    const newEnd = e.target.value;
    if (new Date(newEnd) > new Date(startDate)) {
      setEndDate(newEnd);
    }
  };

  const handleGenerate = (e) => {
      e.preventDefault();
      // Pass the state to the itinerary generator
      navigate(`/itinerary/${id}`, {
          state: { tempo, focus, days, startDate, endDate, destination: dest }
      });
  };

  return (
    <div style={{paddingBottom: '8rem'}}>
      {/* Hero Banner */}
      <div className="hero-images" style={{height: '65vh', position: 'relative', borderRadius: '0 0 48px 48px', overflow: 'hidden'}}>
          <img src={dest.image || dest.img} alt={dest.name} style={{width:'100%', height:'100%', objectFit:'cover'}} />
          <div className="gradient-full" style={{position:'absolute', inset:0}}></div>
          <div className="layout-container" style={{position:'absolute', bottom: '12rem', left: '0', right: '0', padding: '0 3rem'}}>
             <span style={{color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block'}}>Curating Your Journey</span>
             <h1 className="hero-title" style={{color: 'white', lineHeight: '1.1'}}>{dest.name}<br/><span style={{opacity: 0.9, fontStyle: 'italic', fontWeight: 300}}>Atelier</span></h1>
          </div>
      </div>

      {/* AI Destination Story */}
      <div className="layout-container" style={{ position: 'relative', zIndex: 20, marginTop: '-4rem', marginBottom: '1.5rem' }}>
        <DestinationStory destinationName={dest.name} />
      </div>

      {/* Configurator Card */}
      <div className="layout-container" style={{position: 'relative', zIndex: 20}}>

          <div style={{
              backgroundColor: 'var(--surface-container-lowest)', 
              padding: '4rem 6rem', 
              borderRadius: '32px',
              boxShadow: '0 24px 48px rgba(0, 52, 65, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(32px)',
              WebkitBackdropFilter: 'blur(32px)'
          }}>
              <h2 className="section-title" style={{fontSize: '2rem', marginBottom: '0.5rem'}}>Pacing & Rhythm</h2>
              <p className="hero-description" style={{fontSize: '1.125rem', marginBottom: '4rem', maxWidth: '36rem'}}>
                  Define the tempo of your exploration. A well-curated journey balances profound discovery with essential pause.
              </p>

              <form onSubmit={handleGenerate}>
                  {/* Date-based Duration Configuration */}
                  <div className="date-duration-group">
                    <div className="date-duration-header">
                      <span className="material-symbols-outlined" style={{fontSize: '1.5rem', color: 'var(--primary)'}}>date_range</span>
                      <span className="config-label" style={{margin: 0}}>Trip Preferences</span>
                    </div>
                    <div className="date-fields-row">
                      <div className="date-field">
                        <label className="date-field-label">DURATION</label>
                        <div className="date-field-display duration-display">
                          <span>{days} {days === 1 ? 'day' : 'days'}</span>
                        </div>
                      </div>
                      <div className="date-field">
                        <label className="date-field-label">START DATE</label>
                        <DatePicker
                          value={startDate}
                          minDate={toDateString(today)}
                          onChange={handleStartDateChange}
                          label="Start Date"
                        />
                      </div>
                      <div className="date-field">
                        <label className="date-field-label">END DATE</label>
                        <DatePicker
                          value={endDate}
                          minDate={startDate}
                          onChange={handleEndDateChange}
                          label="End Date"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="config-group">
                      <span className="config-label">Desired Tempo</span>
                      <div className="tempo-radio-group">
                          {['Leisurely', 'Balanced', 'Immersive'].map(t => (
                              <div key={t} className={`tempo-pill ${tempo === t ? 'active' : ''}`} onClick={() => setTempo(t)}>
                                  {t}
                              </div>
                          ))}
                      </div>
                  </div>

                  <div className="config-group" style={{marginTop: '4rem'}}>
                      <span className="config-label">Aesthetic Focus</span>
                      <div className="aesthetic-grid">
                          {[
                              { id: 'Overall', icon: 'auto_awesome', img: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400' },
                              { id: 'Architecture', icon: 'account_balance', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400' },
                              { id: 'Gastronomy', icon: 'restaurant', img: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400' },
                              { id: 'Art & Design', icon: 'palette', img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400' }
                          ].map(focusItem => (
                              <div key={focusItem.id} className={`aesthetic-card ${focus === focusItem.id ? 'active' : ''}`} onClick={() => setFocus(focusItem.id)}>
                                  <img src={focusItem.img} className="aesthetic-img" alt={focusItem.id} />
                                  <div className="aesthetic-overlay">
                                      <span className="aesthetic-title">
                                          <span className="material-symbols-outlined icon-sm">{focusItem.icon}</span>
                                          {focusItem.id}
                                      </span>
                                  </div>
                                  <div className="aesthetic-active-icon"><span className="material-symbols-outlined icon-sm" style={{fontSize: '1.25rem'}}>check</span></div>
                              </div>
                          ))}
                      </div>
                  </div>

                  <div style={{marginTop: '5rem', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(192, 200, 203, 0.2)', paddingTop: '3rem'}}>
                      <button type="submit" className="btn btn-primary btn-large" style={{borderRadius: '16px', padding: '1.25rem 3rem', fontSize: '1.125rem'}}>
                          Curate Chronicle
                          <span className="material-symbols-outlined" style={{marginLeft: '0.5rem'}}>arrow_forward_ios</span>
                      </button>
                  </div>
              </form>
          </div>
      </div>
    </div>
  );
}
