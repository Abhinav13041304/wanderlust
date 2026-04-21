import { useState, useEffect } from 'react';
import { callGroq } from '../utils/groqApi';

/**
 * DestinationStory — AI-generated evocative travel essay for the Atelier page.
 * Renders as a premium italic blockquote with a typewriter reveal animation.
 */
export default function DestinationStory({ destinationName }) {
  const [story, setStory] = useState('');
  const [displayed, setDisplayed] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!destinationName) return;

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await callGroq(
          'You are a poetic luxury travel writer. Write vivid, sensory prose.',
          `Write a 3-4 sentence evocative travel essay about ${destinationName}. Paint a vivid sensory picture of what it FEELS like to arrive there — the light, the air, the sounds, the spirit of the place. Keep it lyrical but grounded. Respond with JSON: { "story": "..." }`,
        );
        if (!cancelled) setStory(data.story || '');
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [destinationName]);

  // Typewriter effect
  useEffect(() => {
    if (!story) return;
    setDisplayed('');
    let i = 0;
    const id = setInterval(() => {
      i++;
      setDisplayed(story.slice(0, i));
      if (i >= story.length) clearInterval(id);
    }, 18);
    return () => clearInterval(id);
  }, [story]);

  if (error) return null; // fail silently — this is an enhancement

  return (
    <div className="destination-story">
      {loading ? (
        <div className="story-skeleton">
          <div className="skeleton-line" style={{ width: '90%' }}></div>
          <div className="skeleton-line" style={{ width: '75%' }}></div>
          <div className="skeleton-line" style={{ width: '60%' }}></div>
        </div>
      ) : (
        <blockquote className="story-quote">
          <span className="story-open-quote">"</span>
          {displayed}
          {displayed.length < story.length && <span className="story-cursor">|</span>}
          {displayed.length >= story.length && <span className="story-open-quote">"</span>}
        </blockquote>
      )}
    </div>
  );
}
