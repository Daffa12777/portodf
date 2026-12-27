import { useEffect, useRef, useState } from 'react';

/**
 * Mounts a three.js scene inside a host element.
 * The 3D code is only downloaded once the host is near the viewport.
 */
export function useScene(load, theme, callbacks) {
  const host = useRef(null);
  const scene = useRef(null);
  const latest = useRef({ theme, callbacks, load });
  const [state, setState] = useState('loading'); // loading | ready | unavailable

  useEffect(() => { latest.current = { theme, callbacks, load }; });

  useEffect(() => {
    const element = host.current;
    let cancelled = false;
    let canvas;

    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const create = await latest.current.load();
        if (cancelled) return;
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        element.append(canvas);
        scene.current = create(canvas, {
          theme: latest.current.theme,
          still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onFrame: (data) => latest.current.callbacks.onFrame?.(data),
          onStep: (step) => latest.current.callbacks.onStep?.(step),
        });
        setState('ready');
      } catch {
        canvas?.remove();
        if (!cancelled) setState('unavailable');
      }
    }, { rootMargin: '400px' });
    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
      scene.current?.destroy();
      scene.current = null;
      canvas?.remove();
    };
  }, []);

  useEffect(() => { scene.current?.setTheme?.(theme); }, [theme]);

  return { host, scene, state };
}
