import { useLayoutEffect, useRef, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BugPage } from './pages/Bugs';
import { BugDetailPage } from './pages/BugDetail';
import { HeroSection } from './components/HeroSection/index';
import type { SearchDeps } from './search/types';

interface HomePageProps {
  searchDeps?: SearchDeps;
}

export function HomePage({ searchDeps }: HomePageProps) {
  const bugsSectionRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTrigger, setSearchTrigger] = useState(0);

  const scrollToBugs = (behaviorOverride?: ScrollBehavior) => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    bugsSectionRef.current?.scrollIntoView?.({
      behavior: behaviorOverride ?? (prefersReducedMotion ? 'auto' : 'smooth'),
      block: 'start',
    });
  };

  useLayoutEffect(() => {
    const state = location.state as { scrollToBugs?: boolean } | null;
    if (state?.scrollToBugs) {
      scrollToBugs('auto');
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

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
        <Route path="/bugs/:bugId" element={<BugDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
