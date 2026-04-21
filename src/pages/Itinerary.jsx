import { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import BudgetEstimator from '../components/BudgetEstimator.jsx';
import PackingList from '../components/PackingList.jsx';
import PhraseGuide from '../components/PhraseGuide.jsx';
import FoodGuide from '../components/FoodGuide.jsx';
import TravelCopilot from '../components/TravelCopilot.jsx';

export default function Itinerary() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!state || !state.destination) {
      navigate(`/trip-details/${id}`);
      return;
    }

    const generateItinerary = async () => {
      const apiKey = import.meta.env.VITE_GROQ_API_KEY;
      if (!apiKey || apiKey.includes('your_groq_api_key_here')) {
        setError('Missing Groq API Key. Please add VITE_GROQ_API_KEY to your .env.local file.');
        setLoading(false);
        return;
      }

      const { destination, tempo, focus, days } = state;
      const focusInstruction = focus === 'Overall' 
        ? 'Cover a balanced mix of architecture, gastronomy, art, culture, nature, and local experiences.'
        : `The aesthetic focus is ${focus} (emphasize this heavily).`;
      
      const promptText = `As a luxury travel curator, design a highly specific, bespoke ${days}-day itinerary for ${destination.name}. 
      The traveler desires a '${tempo}' pace. ${focusInstruction}
      IMPORTANT: Each day MUST have exactly 4 activities: morning, late_morning, afternoon, and evening.
      Each activity must have UNIQUE, SPECIFIC imageKeywords that are different from every other activity. Use the specific landmark name, dish name, or place name as keywords.
      Respond ONLY with valid JSON exactly matching this schema, completely unformatted (no markdown wrapper, just raw JSON text).
      {
        "itinerary": [
          {
            "day": 1,
            "morning": { "time": "08:00 AM", "title": "string", "description": "detailed string (2-3 sentences)", "imageKeywords": "specific landmark or place name" },
            "late_morning": { "time": "10:30 AM", "title": "string", "description": "detailed string (2-3 sentences)", "imageKeywords": "specific unique keyword" },
            "afternoon": { "time": "01:00 PM", "title": "string", "description": "detailed string (2-3 sentences)", "imageKeywords": "specific unique keyword" },
            "evening": { "time": "06:00 PM", "title": "string", "description": "detailed string (2-3 sentences)", "imageKeywords": "specific unique keyword" }
          }
        ],
        "reserve": { "estimatedTotal": "₹X,XX,XXX", "hotelTier": "string", "diningNotes": "string" },
        "atelierNotes": "A poetic paragraph giving context and tips for this specific curation."
      }
      The estimatedTotal MUST be in Indian Rupees (₹). Use realistic INR pricing.`;

      try {
        const res = await fetch(`https://api.groq.com/openai/v1/chat/completions`, {
          method: 'POST',
          headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              { role: "system", content: "You are a luxury travel curator. Output ONLY valid, strictly formatted JSON matching the schema precisely. No markdown wrappings, no colloquial text." },
              { role: "user", content: promptText }
            ],
            temperature: 0.7,
            response_format: { type: "json_object" }
          })
        });

        if (!res.ok) {
           const errText = await res.text();
           throw new Error(`Groq API Auth/Request Failed: ${res.status} - ${errText}`);
        }
        
        const jsonResponse = await res.json();
        let responseText = jsonResponse.choices[0].message.content;
        
        // Sometimes LLMs wrap JSON in markdown block even when told not to. Clean it:
        responseText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
        
        const parsedData = JSON.parse(responseText);
        setData(parsedData);
      } catch (err) {
        console.error("Groq JSON Parse Error:", err);
        setError(`Failed: ${err.message}. Please check console for details or verify your API key.`);
      } finally {
        setLoading(false);
      }
    };

    generateItinerary();
  }, [id, state, navigate]);

  if (!state || !state.destination) return null;
  const dest = state.destination;

  if (loading) {
    return (
      <div className="layout-container" style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'80vh'}}>
         <div style={{width: '64px', height: '64px', borderRadius: '50%', border: '4px solid var(--outline-variant)', borderTopColor: 'var(--primary)', animation: 'spin 1s linear infinite', marginBottom: '2rem'}}></div>
         <h2 style={{fontFamily: 'var(--font-headline)', fontStyle: 'italic', fontSize: '2rem', color: 'var(--primary)', marginBottom: '1rem'}}>Curating The Chronicle</h2>
         <p style={{color: 'var(--on-surface-variant)', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '0.875rem'}}>Consulting the Atelier for {dest.name}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="layout-container" style={{paddingTop: '12rem', textAlign: 'center', minHeight: '60vh'}}>
        <div style={{color: 'var(--error-color, red)', marginBottom: '2rem', fontSize: '1.25rem', fontFamily: 'var(--font-headline)'}}>{error}</div>
        <Link to={`/trip-details/${id}`} className="btn btn-outline" style={{textDecoration: 'none'}}>Return to Configuration</Link>
      </div>
    );
  }

  return (
    <div style={{paddingBottom: '8rem'}}>
      {/* Hero */}
      <div className="hero-images" style={{height: '50vh', position: 'relative', borderRadius: '0 0 48px 48px', overflow: 'hidden', marginBottom: '6rem'}}>
          <img src={dest.image || dest.img} alt={dest.name} style={{width:'100%', height:'100%', objectFit:'cover'}} />
          <div className="gradient-full" style={{position:'absolute', inset:0}}></div>
          <div className="layout-container" style={{position:'absolute', bottom: '4rem', left: '0', right: '0', padding: '0 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end'}}>
             <h1 className="hero-title" style={{color: 'white', lineHeight: '1.1'}}>The {dest.name}<br/><span style={{opacity: 0.9, fontStyle: 'italic', fontWeight: 300}}>Chronicle</span></h1>
             <PackingList destinationName={dest.name} days={state.days} tempo={state.tempo} />
          </div>
      </div>

      <div className="layout-container chronicle-layout">
         {/* Timeline */}
         <div className="chronicle-timeline-col">
            {data?.itinerary?.map((dayObj) => (
               <div key={dayObj.day} className="timeline-item">
                  <div className="timeline-dot"></div>
                  <h2 className="day-header">Day {dayObj.day < 10 ? `0${dayObj.day}` : dayObj.day}</h2>
                  
                  {['morning', 'late_morning', 'afternoon', 'evening'].map((period, idx) => {
                    const activity = dayObj[period];
                    if (!activity) return null;
                    const seed = `${dayObj.day}-${idx}-${activity.title?.slice(0,8) || period}`;
                    const keywords = (activity.imageKeywords || 'travel').replace(/\s+/g, ',').toLowerCase();
                    return (
                     <div key={period} className="activity-card">
                        <div className="activity-time">{activity.time}</div>
                        <div className="activity-content">
                           <h3 className="activity-title">{activity.title}</h3>
                           <p className="activity-desc">{activity.description}</p>
                           <div className="activity-image-wrapper">
                              <img 
                                src={`https://loremflickr.com/800/400/${encodeURIComponent(keywords.replace(/,/g, ''))}?random=${encodeURIComponent(seed)}`}
                                alt={activity.title} 
                                className="activity-img" 
                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800'; }}
                              />
                           </div>
                        </div>
                     </div>
                    );
                  })}
               </div>
            ))}
         </div>

         {/* Sidebar */}
         <div className="chronicle-sidebar-col">
            <div className="reserve-card">
               <h3 style={{fontSize: '1.75rem', marginBottom: '2.5rem', fontFamily: 'var(--font-headline)'}}>Curated Reserve</h3>
               
               <div style={{marginBottom: '3rem'}}>
                  <span className="reserve-label">Estimated Allocation</span>
                  <div className="reserve-value">{data?.reserve?.estimatedTotal || 'TBD'}</div>
               </div>

               <div style={{marginBottom: '3rem', borderLeft: '3px solid var(--primary)', paddingLeft: '1.5rem'}}>
                  <span className="reserve-label">Accommodation Scope</span>
                  <p style={{fontSize: '1.125rem', color: 'var(--on-surface)'}}>{data?.reserve?.hotelTier}</p>
               </div>

               <div style={{marginBottom: '3rem', borderLeft: '3px solid var(--primary)', paddingLeft: '1.5rem'}}>
                  <span className="reserve-label">Gastronomy Scope</span>
                  <p style={{fontSize: '1.125rem', color: 'var(--on-surface)'}}>{data?.reserve?.diningNotes}</p>
               </div>

               <hr style={{border: 'none', borderTop: '1px solid rgba(192, 200, 203, 0.4)', margin: '3rem 0'}} />

               <h4 style={{fontFamily: 'var(--font-headline)', fontStyle: 'italic', fontSize: '1.5rem', color: 'var(--primary)', marginBottom: '1.5rem'}}>Atelier Notes</h4>
               <p style={{fontSize: '1.05rem', lineHeight: '1.6', color: 'var(--on-surface-variant)', fontStyle: 'italic'}}>
                 "{data?.atelierNotes}"
               </p>

            </div>

            {/* AI-Powered Widgets */}
            <BudgetEstimator destinationName={dest.name} days={state.days} tempo={state.tempo} />
            <FoodGuide destinationName={dest.name} />
            <PhraseGuide destinationName={dest.name} />
         </div>
      </div>

      {/* Travel Copilot */}
      <TravelCopilot destinationName={dest.name} days={state.days} tempo={state.tempo} itineraryData={data} />
    </div>
  );
}
