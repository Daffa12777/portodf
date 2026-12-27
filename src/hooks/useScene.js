import { useEffect, useRef, useState } from 'react';
import { calm, usePaused } from '../motion';

/**
 * Mounts a three.js scene inside a host element.
 * The 3D code is only downloaded once the host is near the viewport.
 * If the device cannot run it, the state becomes "fallback".
 */
export function useScene(load, onStep) {
  const host = useRef(null);
  const scene = useRef(null);
  const paused = usePaused();
  const latest = useRef({ load, onStep, paused });
  const [state, setState] = useState('loading'); // loading | ready | fallback

  useEffect(() => { latest.current = { load, onStep, paused }; });

  useEffect(() => {
    const element = host.current;
    let cancelled = false;
    let canvas;

    const drop = () => {
      scene.current?.destroy();
      scene.current = null;
      canvas?.remove();
      if (!cancelled) setState('fallback');
    };

    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const create = await latest.current.load();
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        element.append(canvas);
        canvas.addEventListener('webglcontextlost', drop);
        scene.current = create(canvas, {
          calm,
          onStep: (step) => latest.current.onStep?.(step),
          onTooSlow: drop,
        });
        scene.current.setPaused(latest.current.paused);
        setState('ready');
      } catch {
        drop();
      }
    }, { rootMargin: '400px' });
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
      canvas?.removeEventListener('webglcontextlost', drop);
      scene.current?.destroy();
      scene.current = null;
      canvas?.remove();
    };
  }, []);

  useEffect(() => { scene.current?.setPaused(paused); }, [paused]);

  return { host, scene, state };
}
