import { useRef } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BugPage } from './pages/Bugs';
import { HeroSection } from './components/HeroSection/index';

function HomePage() {
  const bugsSectionRef = useRef<HTMLElement>(null);

  const handleExploreBugs = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    bugsSectionRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <main>
      <HeroSection onExploreClick={handleExploreBugs} />
      <BugPage ref={bugsSectionRef} id="listagem-bugs" />
    </main>
  );
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
