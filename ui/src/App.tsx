import { useRef, useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BugPage } from './pages/Bugs';
import { HeroSection } from './components/HeroSection/index';
import type { SearchDeps } from './search/types';

interface HomePageProps {
  searchDeps?: SearchDeps;
}

export function HomePage({ searchDeps }: HomePageProps) {
  const bugsSectionRef = useRef<HTMLElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);

  const scrollToBugs = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    bugsSectionRef.current?.scrollIntoView?.({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const handleExploreBugs = () => {
    scrollToBugs();
  };

  const handleSearchBugs = () => {
    setSearchOpen(true);
    setSearchTrigger((prev) => prev + 1);
    scrollToBugs();
  };

  return (
    <main>
      <HeroSection
        onExploreClick={handleExploreBugs}
        onSearchClick={handleSearchBugs}
      />
      <BugPage
        ref={bugsSectionRef}
        id="listagem-bugs"
        searchOpen={searchOpen}
        searchTrigger={searchTrigger}
        onCloseSearch={() => setSearchOpen(false)}
        searchDeps={searchDeps}
      />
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
