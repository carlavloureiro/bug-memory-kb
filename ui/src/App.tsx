import styled from 'styled-components'

const Main = styled.main`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
`

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.accent};
`

function App() {
  return (
    <Main>
      <Title>Página inicial</Title>
    </Main>
  )
}

export default App
