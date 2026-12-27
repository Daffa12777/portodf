import { useEffect, useRef } from 'react';
import { photos } from '../data';
import { calm } from '../motion';

// On wide screens the photos travel sideways while the page scrolls down.
// On phones, and for visitors who prefer less motion, it is a row to swipe.
export default function People() {
  const section = useRef(null);
  const track = useRef(null);

  useEffect(() => {
    const wide = window.matchMedia('(min-width: 821px) and (min-height: 600px)');
    const el = section.current;
    let frame = 0;
    let near = false;
    let shown = 0;
    let distance = 0;

    const measure = () => {
      const on = wide.matches && !calm;
      el.classList.toggle('pinned', on);
      distance = on ? Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth) : 0;
      el.style.height = on ? `${window.innerHeight + distance}px` : '';
      if (!on) track.current.style.transform = '';
    };
    const tick = () => {
      if (distance) {
        const goal = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / distance));
        shown += (goal - shown) * 0.12;
        if (Math.abs(goal - shown) < 0.0004) shown = goal;
        track.current.style.transform = `translate3d(${-shown * distance}px, 0, 0)`;
        track.current.style.setProperty('--shift', shown.toFixed(4));
      }
      if (near) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      near = entry.isIntersecting;
      if (near) frame = requestAnimationFrame(tick);
    }, { rootMargin: '200px' });

    measure();
    observer.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  return (
    <section className="people" id="people" ref={section}>
      <div className="people-view">
        <h2 className="wrap" data-reveal="title">People and events</h2>
        <div className="track-view" tabIndex="0" role="group" aria-label="Photos, scroll sideways">
          <div className="track" ref={track}>
            {photos.map((p) => (
              <figure key={p.file} style={{ '--ratio': p.width / p.height }}>
                <div><img src={`${import.meta.env.BASE_URL}photos/${p.file}`} width={p.width} height={p.height} loading="lazy" alt={p.alt} /></div>
                <figcaption><strong>{p.title}</strong> {p.text}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
