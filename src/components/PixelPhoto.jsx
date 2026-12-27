import { useEffect, useRef } from 'react';
import { calm } from '../motion';

const load = (src) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

// The photo sharpens out of large pixels. With `from`, it starts as that other photo.
export default function PixelPhoto({ src, from, alt }) {
  const canvas = useRef(null);

  useEffect(() => {
    if (calm) return undefined;
    const el = canvas.current;
    let frame = 0;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const [now, before] = await Promise.all([load(src), from ? load(from) : null]).catch(() => []);
      if (!now || !el.isConnected) { el.hidden = true; return; }
      const ctx = el.getContext('2d');
      const small = document.createElement('canvas');
      const start = performance.now();
      const draw = (time) => {
        const t = Math.min(1, Math.max(0, (time - start) / (before ? 2600 : 1500)));
        const first = before && t < 0.5;
        // How sharp the picture is: 0 is ten pixels wide, 1 is the full photo.
        const sharp = before ? Math.abs(t - 0.5) * 2 : t;
        const columns = Math.round(10 * (el.width / 10) ** (sharp ** 1.6));
        small.width = columns;
        small.height = Math.round((columns * el.height) / el.width);
        small.getContext('2d').drawImage(first ? before : now, 0, 0, small.width, small.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, 0, 0, el.width, el.height);
        if (t < 1) frame = requestAnimationFrame(draw);
        else el.hidden = true;
      };
      frame = requestAnimationFrame(draw);
    }, { threshold: 0.45 });
    observer.observe(el);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [src, from]);

  return (
    <div className="pixel-photo">
      <img src={src} width="1044" height="1404" loading="lazy" alt={alt} />
      {!calm && <canvas ref={canvas} width="522" height="702" aria-hidden="true" />}
    </div>
  );
}
