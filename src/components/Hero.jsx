import { useRef } from 'react';
import { links } from '../data';
import { useScene } from '../hooks/useScene';

const load = () => import('../three/valley').then((m) => m.createValley);

// Each landmark in the valley leads to a project.
const places = [
  ['towers', 'Tamper-proof messages', '#hmac'],
  ['camera', 'Vehicle detection', '#federated'],
  ['pump', 'ManualMechanic', '#manualmechanic'],
  ['lab', 'Boostify', '#boostify'],
  ['field', 'AgroSense', '#agrosense'],
  ['pothole', 'Road damage', '#road-damage-detection'],
];

export default function Hero({ theme }) {
  const pins = useRef({});
  const boxes = useRef([]);

  // Runs every frame, so it writes styles directly instead of going through React state.
  const onFrame = ({ anchors, boxes: seen }) => {
    const width = host.current?.clientWidth ?? 0;
    const height = host.current?.clientHeight ?? 0;
    places.forEach(([key]) => {
      const pin = pins.current[key];
      if (!pin) return;
      const { x, y } = anchors[key];
      const half = pin.offsetWidth / 2 + 8;
      const inside = x > half && x < width - half && y < height - 6;
      pin.style.visibility = inside ? 'visible' : 'hidden';
      pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    });
    seen.forEach((b, i) => {
      const box = boxes.current[i];
      if (!box) return;
      box.style.opacity = b ? 1 : 0;
      if (!b) return;
      box.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px)`;
      box.style.width = `${b.w.toFixed(1)}px`;
      box.style.height = `${b.h.toFixed(1)}px`;
      box.dataset.name = b.name;
    });
  };

  const { host, state } = useScene(load, theme, { onFrame });

  return (
    <section className={`hero ${state}`} id="top">
      <div className="hero-scene" ref={host}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="detection" key={i} aria-hidden="true" ref={(el) => { boxes.current[i] = el; }} />
        ))}
      </div>
      <nav className="pins" aria-label="Projects in the valley">
        {places.map(([key, label, href]) => (
          <a key={key} href={href} ref={(el) => { pins.current[key] = el; }}>{label}</a>
        ))}
      </nav>
      <div className="wrap hero-text">
        <h1><span>Hi, I&apos;m Daffa.</span> <span>I teach machines to see.</span></h1>
        <p>
          Machine learning research assistant at the CPS Laboratory, Telkom University.
          Pick a landmark in the valley to see what I built.
        </p>
        <a className="button" href={links.cv} target="_blank" rel="noopener noreferrer">View my CV</a>
      </div>
    </section>
  );
}
