import { useSyncExternalStore } from 'react';

// Visitors whose system asks for less motion get a calmer version: things still move,
// but the camera stays put and nothing slides across the screen.
export const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let paused = false;
const listeners = new Set();

export function togglePaused() {
  paused = !paused;
  listeners.forEach((l) => l());
}

export const usePaused = () => useSyncExternalStore(
  (l) => { listeners.add(l); return () => listeners.delete(l); },
  () => paused,
);

// Marks elements with data-reveal as seen once they scroll into view.
export function watchReveals(root) {
  document.documentElement.classList.add('animate');
  if (calm) document.documentElement.classList.add('calm');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.dataset.seen = '';
      observer.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  root.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
