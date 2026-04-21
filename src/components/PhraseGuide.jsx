import { useState } from 'react';
import { callGroq } from '../utils/groqApi';

/**
 * PhraseGuide — AI-generated essential local phrases for the destination.
 */
export default function PhraseGuide({ destinationName }) {
  const [phrases, setPhrases] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const generate = async () => {
    setExpanded(true);
    if (phrases) return;
    setLoading(true);
    setError(null);
    try {
      const data = await callGroq(
        'You are a language and culture expert. Provide practical travel phrases.',
        `Generate 12 essential travel phrases for a visitor to ${destinationName}. Include the local/primary language. Respond with JSON:
        {
          "language": "Local language name",
          "phrases": [
            { "english": "Hello", "local": "Translated word", "pronunciation": "phonetic guide" }
          ]
        }`,
      );
      setPhrases(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="phrase-guide">
      <button className="sidebar-accordion-btn" onClick={generate}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="material-symbols-outlined icon-sm">translate</span>
          <span>Local Phrases</span>
        </div>
        <span className="material-symbols-outlined icon-sm" style={{ transition: 'transform 0.3s', transform: expanded ? 'rotate(180deg)' : 'rotate(0)' }}>
          expand_more
        </span>
      </button>

      {expanded && (
        <div className="phrase-content">
          {loading && (
            <div className="widget-loading">
              <div className="widget-spinner"></div>
              <span>Learning the language...</span>
            </div>
          )}

          {error && <p className="widget-error">{error}</p>}

          {phrases && (
            <>
              <div className="phrase-language-badge">
                🗣️ {phrases.language}
              </div>
              <div className="phrase-list">
                {phrases.phrases?.map((p, i) => (
                  <div key={i} className="phrase-row">
                    <span className="phrase-english">{p.english}</span>
                    <div className="phrase-local-wrap">
                      <span className="phrase-local">{p.local}</span>
                      <span className="phrase-pronunciation">/{p.pronunciation}/</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
