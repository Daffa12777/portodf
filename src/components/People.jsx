import { useEffect, useRef, useState } from 'react';
import { photos } from '../data';
import { calm, usePaused } from '../motion';

const base = `${import.meta.env.BASE_URL}photos/`;
const SPEED = calm ? 22 : 48; // pixels per second

// The photos drift sideways by themselves in an endless row. It is a normal scroll area,
// so swiping, trackpads and arrow keys work too, and any of those make it wait a moment.
export default function People() {
  const view = useRef(null);
  const allPaused = usePaused();
  const [held, setHeld] = useState(false);
  const stopped = allPaused || held;

  useEffect(() => {
    const el = view.current;
    let frame = 0;
    let last = 0;
    let x = el.scrollLeft;
    let resumeAt = 0;
    let hovering = false;

    const step = (now) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const loop = el.firstElementChild.children[photos.length].offsetLeft - el.firstElementChild.children[0].offsetLeft;
      if (stopped || hovering || now < resumeAt) x = el.scrollLeft;
      else x += SPEED * dt;
      if (x >= loop) x -= loop;
      if (Math.abs(x - el.scrollLeft) > 0.4) el.scrollLeft = x;
    };
    const wait = () => { resumeAt = performance.now() + 2500; };
    const enter = (e) => { if (e.pointerType === 'mouse') hovering = true; };
    const leave = () => { hovering = false; };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry.isIntersecting) frame = requestAnimationFrame(step);
    });

    observer.observe(el);
    const waits = ['wheel', 'touchstart', 'touchmove', 'keydown'];
    waits.forEach((type) => el.addEventListener(type, wait, { passive: true }));
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      waits.forEach((type) => el.removeEventListener(type, wait));
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
    };
  }, [stopped]);

  return (
    <section className="people" id="people">
      <div className="wrap people-head">
        <h2 data-reveal="title">People and events</h2>
        <button type="button" onClick={() => setHeld(!held)}>{held ? 'Play slideshow' : 'Pause slideshow'}</button>
      </div>
      <div className="track-view" ref={view} tabIndex="0" role="group" aria-label="Photos, scroll sideways">
        <div className="track">
          {[...photos, ...photos].map((p, i) => {
            const copy = i >= photos.length;
            return (
              <figure key={`${p.file}-${copy}`} style={{ '--ratio': p.width / p.height }} aria-hidden={copy || undefined}>
                <img
                  src={`${base}${p.file}`}
                  srcSet={`${base}${p.file} 1280w, ${base}${p.file.replace('.webp', '@2x.webp')} 2400w`}
                  sizes={`(max-width: 820px) 100vw, ${Math.round((p.width / p.height) * 60)}vh`}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  alt={copy ? '' : p.alt}
                />
                <figcaption><strong>{p.title}</strong> {p.text}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
