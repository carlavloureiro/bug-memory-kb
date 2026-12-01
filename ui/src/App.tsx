import { HashRouter, Routes, Route } from 'react-router-dom';
import { GraphPage } from './pages/Graph';
import { HeroSection } from './components/HeroSection/index';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HeroSection />} />
        <Route path="/grafo" element={<GraphPage />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
