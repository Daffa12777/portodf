import { useState, useEffect } from 'react';
import '../styles/loading.css';

/**
 * LoadingScreen — Premium 3D orbital animation
 * No text, pure visual elegance
 */
export default function LoadingScreen({ onComplete }) {
  const [stage, setStage] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 200),   // core appears
      setTimeout(() => setStage(2), 600),   // ring 1
      setTimeout(() => setStage(3), 1000),  // ring 2
      setTimeout(() => setStage(4), 1400),  // ring 3 + particles
      setTimeout(() => setStage(5), 2800),  // collapse
      setTimeout(() => {
        setFadeOut(true);
        setTimeout(() => onComplete(), 900);
      }, 3400),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <div className={`loading-screen ${fadeOut ? 'fade-out' : ''}`} aria-label="Loading">
      {/* 3D Scene */}
      <div className="scene-3d">
        <div className={`orbital-system ${stage >= 5 ? 'collapse' : ''}`}>
          {/* Core */}
          <div className={`core ${stage >= 1 ? 'visible' : ''}`}>
            <div className="core-inner" />
            <div className="core-glow" />
          </div>

          {/* Ring 1 — horizontal */}
          <div className={`orbital-ring ring-1 ${stage >= 2 ? 'visible' : ''}`}>
            <div className="ring-track" />
            <div className="ring-dot" />
          </div>

          {/* Ring 2 — tilted X */}
          <div className={`orbital-ring ring-2 ${stage >= 3 ? 'visible' : ''}`}>
            <div className="ring-track" />
            <div className="ring-dot" />
          </div>

          {/* Ring 3 — tilted Y */}
          <div className={`orbital-ring ring-3 ${stage >= 4 ? 'visible' : ''}`}>
            <div className="ring-track" />
            <div className="ring-dot" />
          </div>
        </div>

        {/* Floating particles */}
        <div className={`scene-particles ${stage >= 4 ? 'visible' : ''}`}>
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="scene-particle"
              style={{
                '--angle': `${i * 30}deg`,
                '--delay': `${i * 0.15}s`,
                '--distance': `${100 + (i % 3) * 40}px`,
                '--size': `${2 + (i % 3)}px`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Loading bar */}
      <div className={`loading-progress ${stage >= 2 ? 'visible' : ''}`}>
        <div className={`loading-progress-fill ${stage >= 5 ? 'complete' : ''}`} />
      </div>
    </div>
  );
}
