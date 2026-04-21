import { useState, useRef, useEffect } from 'react';
import { callGroqText } from '../utils/groqApi';

/**
 * TravelCopilot — AI travel assistant side-panel chat for the Itinerary page.
 * Has full context of the user's itinerary and destination.
 */
export default function TravelCopilot({ destinationName, days, tempo, itineraryData }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hi! I'm your travel copilot for ${destinationName}. Ask me anything about your trip — packing tips, local customs, restaurant recs, or changes to your itinerary. ✈️` }
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, thinking]);

  const buildContext = () => {
    const itinerarySummary = itineraryData?.itinerary?.map(day => {
      const morning = day.morning ? `Morning: ${day.morning.title} - ${day.morning.description}` : '';
      const afternoon = day.afternoon ? `Afternoon: ${day.afternoon.title} - ${day.afternoon.description}` : '';
      return `Day ${day.day}: ${morning}. ${afternoon}`;
    }).join('\n') || 'No itinerary generated yet.';

    return `You are a premium travel copilot assistant for a ${days}-day trip to ${destinationName} at a ${tempo} pace.

Here is the user's current itinerary:
${itinerarySummary}

Budget estimate: ${itineraryData?.reserve?.estimatedTotal || 'Not calculated'}.
Hotel tier: ${itineraryData?.reserve?.hotelTier || 'Not specified'}.
Dining notes: ${itineraryData?.reserve?.diningNotes || 'None'}.

Be helpful, concise, and friendly. Give specific, actionable advice. Keep responses under 150 words unless asked for detail.`;
  };

  const handleSend = async () => {
    if (!input.trim() || thinking) return;

    const userMsg = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setThinking(true);

    try {
      const reply = await callGroqText(buildContext(), input.trim(), { temperature: 0.8 });
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Sorry, I encountered an error: ${err.message}` }]);
    } finally {
      setThinking(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    '🧳 What should I pack?',
    '💰 Is this trip expensive?',
    '🍽️ Best local food?',
    '🗣️ Key phrases to know?',
  ];

  return (
    <>
      {/* Floating Toggle */}
      <button className={`copilot-toggle ${open ? 'active' : ''}`} onClick={() => setOpen(!open)} aria-label="Toggle Travel Copilot">
        <span className="material-symbols-outlined">{open ? 'close' : 'flight'}</span>
        {!open && <span className="copilot-toggle-label">Copilot</span>}
      </button>

      {/* Side Panel */}
      <div className={`copilot-panel ${open ? 'open' : ''}`}>
        <div className="copilot-header">
          <div>
            <h3 className="copilot-title">✈️ Travel Copilot</h3>
            <p className="copilot-subtitle">{destinationName} · {days} days</p>
          </div>
        </div>

        {/* Quick Actions - show only if conversation is fresh */}
        {messages.length <= 1 && (
          <div className="copilot-quick-actions">
            {quickActions.map((q, i) => (
              <button key={i} className="copilot-quick-btn" onClick={() => { setInput(q); }}>
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="copilot-messages">
          {messages.map((msg, i) => (
            <div key={i} className={`copilot-msg ${msg.role}`}>
              <div className="copilot-msg-bubble">
                {msg.content}
              </div>
            </div>
          ))}
          {thinking && (
            <div className="copilot-msg assistant">
              <div className="copilot-msg-bubble copilot-thinking">
                <span className="thinking-dot"></span>
                <span className="thinking-dot"></span>
                <span className="thinking-dot"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="copilot-input-area">
          <input
            type="text"
            className="copilot-input"
            placeholder="Ask anything about your trip..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={thinking}
          />
          <button className="copilot-send" onClick={handleSend} disabled={thinking || !input.trim()}>
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {open && <div className="copilot-backdrop" onClick={() => setOpen(false)} />}
    </>
  );
}
