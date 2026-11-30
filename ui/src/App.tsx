import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import styled from 'styled-components';
import { GraphPage } from './pages/Graph';

const Main = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: 1.5rem;
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.accent};
`;

const NavLink = styled(Link)`
  color: ${({ theme }) => theme.colors.accent};
  font-size: 1.125rem;
  font-weight: 500;
  text-decoration: underline;

  &:hover {
    opacity: 0.85;
  }
`;

function Home() {
  return (
    <Main>
      <Title>Página inicial</Title>
      <GraphPage />
    </Main>
  );
}

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
