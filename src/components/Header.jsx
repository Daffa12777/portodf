import { useEffect, useState } from 'react';

export default function Header({ theme, toggleTheme }) {
  const [place, setPlace] = useState('top'); // top | shown | hidden
  const next = theme === 'light' ? 'dark' : 'light';

  // Out of the way while reading down, back as soon as someone scrolls up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 0.75) setPlace('top');
      else if (Math.abs(y - last) > 6) setPlace(y < last ? 'shown' : 'hidden');
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`header ${place}`}>
      <div className="wrap">
        <a href="#top" className="header-name">Daffa Fadlurrahman</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
        </nav>
        <button type="button" className="theme" onClick={toggleTheme} aria-label={`Switch to ${next} mode`}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {next === 'dark'
              ? <path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" />
              : <><circle cx="12" cy="12" r="4.200" /><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" /></>}
          </svg>
        </button>
      </div>
    </header>
  );
}
