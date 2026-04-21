import { useState, useEffect } from 'react';

export default function HeroAppPreview() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const sequence = [
      { step: 0, duration: 2500 }, // Curating...
      { step: 1, duration: 1500 }, // Timeline
      { step: 2, duration: 2000 }, // Packing list
      { step: 3, duration: 4000 }  // Copilot
    ];

    let currentStep = 0;
    let timeoutId;

    const runSequence = () => {
      setStep(sequence[currentStep].step);
      timeoutId = setTimeout(() => {
        currentStep = (currentStep + 1) % sequence.length;
        runSequence();
      }, sequence[currentStep].duration);
    };

    runSequence();

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="hero-app-preview perspective-card shadow-heavy">
      <div className="hap-header">
        <div className="hap-header-dots">
          <span></span><span></span><span></span>
        </div>
        <div className="hap-header-title">London Chronicle</div>
      </div>

      <div className="hap-body">
        {/* State 0: Skeleton Loader */}
        <div className={`hap-skeleton ${step === 0 ? 'active' : ''}`}>
          <div className="hap-skeleton-pulse">
            <div className="hap-loader-spinner"></div>
            <span>Curating Journey...</span>
          </div>
          <div className="hap-shimmer hap-skel-title"></div>
          <div className="hap-shimmer hap-skel-box"></div>
          <div className="hap-shimmer hap-skel-box"></div>
        </div>

        {/* State 1+: Timeline */}
        <div className={`hap-timeline ${step >= 1 ? 'active' : ''}`}>
          <div className="hap-day-header">Day 01</div>
          
          <div className="hap-activity">
            <div className="hap-activity-time">09:00</div>
            <div className="hap-activity-card">
              <div className="hap-activity-img" style={{backgroundImage: 'url(https://images.unsplash.com/photo-1513635269975-59693e0cd156?w=200&q=80)'}}></div>
              <div className="hap-activity-info">
                <h4>Westminster</h4>
                <p>Morning stroll</p>
              </div>
            </div>
          </div>

          <div className="hap-activity" style={{animationDelay: '0.2s'}}>
            <div className="hap-activity-time">13:00</div>
            <div className="hap-activity-card">
              <div className="hap-activity-img" style={{backgroundImage: 'url(https://images.unsplash.com/photo-1528495612343-9ca9f4a4de28?w=200&q=80)'}}></div>
              <div className="hap-activity-info">
                <h4>Borough Mkt</h4>
                <p>Street food lunch</p>
              </div>
            </div>
          </div>
        </div>

        {/* State 2+: Packing List overlay */}
        <div className={`hap-widget hap-packing ${step >= 2 ? 'active' : ''}`}>
          <div className="hap-widget-header">
            <span className="material-symbols-outlined" style={{fontSize: '1rem'}}>luggage</span>
            <span>Packing List updated</span>
          </div>
          <ul className="hap-widget-list">
            <li><span className="material-symbols-outlined">check_circle</span> Umbrella (Rain expected)</li>
            <li><span className="material-symbols-outlined">check_circle</span> Walking Sneakers</li>
          </ul>
        </div>

        {/* State 3+: Copilot Bubble */}
        <div className={`hap-copilot ${step === 3 ? 'active' : ''}`}>
          <div className="hap-copilot-avatar">
            <span className="material-symbols-outlined">smart_toy</span>
          </div>
          <div className="hap-copilot-msg">
            I noticed you love street food! I've added a hidden gem near the market.
          </div>
        </div>

      </div>
    </div>
  );
}
