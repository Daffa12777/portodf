import { useEffect } from 'react';
import { watchReveals } from './motion';
import { useTheme } from './hooks/useTheme';
import Header from './components/Header';
import Hero from './components/Hero';
import Work from './components/Work';
import People from './components/People';
import About from './components/About';
import Contact from './components/Contact';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => watchReveals(document.body), []);

  return (
    <>
      <a className="skip" href="#work">Skip to work</a>
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main>
        <Hero />
        <Work />
        <People />
        <About />
      </main>
      <Contact />
    </>
  );
}
