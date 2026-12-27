import { useEffect, useRef } from 'react';
import { tools, childhood } from '../data';
import { Logo } from '../icons';
import PixelIcon from './PixelIcon';

const photo = (name) => `${import.meta.env.BASE_URL}photos/${name}.webp`;
const then = photo('daffa-then');
const now = photo('daffa-now');

export default function Eras() {
  const section = useRef(null);

  useEffect(() => {
    const el = section.current;
    const wide = window.matchMedia('(min-width: 1000px) and (min-height: 660px)');
    let frame = 0;
    let turn = 0;

    const step = () => {
      frame = requestAnimationFrame(step);
      const travelled = -el.getBoundingClientRect().top / (el.offsetHeight - window.innerHeight);
      // Hold each photo for a while before and after the turn.
      const goal = Math.min(1, Math.max(0, (travelled - 0.2) / 0.5));
      turn += (goal - turn) * 0.11;
      if (Math.abs(goal - turn) < 0.0005) turn = goal;
      el.style.setProperty('--turn', turn.toFixed(4));
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && wide.matches) frame = requestAnimationFrame(step);
    });
    const setup = () => {
      cancelAnimationFrame(frame);
      el.classList.toggle('pinned', wide.matches);
      el.style.removeProperty('--turn');
      observer.unobserve(el);
      observer.observe(el);
    };

    setup();
    wide.addEventListener('change', setup);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      wide.removeEventListener('change', setup);
    };
  }, []);

  return (
    <div className="eras" ref={section}>
      <div className="era-stage">
        <img className="era-photo first" src={then} width="1044" height="1403" loading="lazy" alt="Daffa as a small boy, holding a microphone at a party" />
        <div className="era-text then">
          <h3 data-reveal="title">Then</h3>
          <p data-reveal="rise">My first skills came from a controller and a phone screen.</p>
          <ul className="tools games" data-reveal="cells">
            {childhood.map(([name, icon], i) => (
              <li key={name} style={{ '--i': i }}><PixelIcon name={icon} />{name}</li>
            ))}
          </ul>
        </div>
        <div className="era-photo turner" data-reveal role="img" aria-label="The childhood photo turns into a photo of Daffa today, at night beside a tea field">
          <img src={then} alt="" />
          <img src={now} alt="" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <span className="slat" key={i} style={{ '--i': i }}>
              <i style={{ backgroundImage: `url("${then}")` }} />
              <i style={{ backgroundImage: `url("${now}")` }} />
            </span>
          ))}
          <div className="era-line" />
        </div>
        <div className="era-text now">
          <h3 data-reveal="title">Now</h3>
          <p data-reveal="rise">These are the tools I build with today.</p>
          <ul className="tools" data-reveal="cells">
            {tools.map((name, i) => (
              <li key={name} style={{ '--i': i }}><Logo name={name} size={36} color />{name}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
