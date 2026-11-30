import { HashRouter, Routes, Route } from 'react-router-dom';
import { GraphPage } from './pages/Graph';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<GraphPage />} />
        <Route path="/grafo" element={<GraphPage />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
