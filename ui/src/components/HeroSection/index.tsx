import bugIllustration from '../../../assets/bug-png.png';
import * as S from './styles';

function ReactAtomIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="React"
      role="img"
    >
      <circle cx="12" cy="12" r="2.1" fill="currentColor" />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="4.2"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="4.2"
        transform="rotate(60 12 12)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="10"
        ry="4.2"
        transform="rotate(120 12 12)"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function HeroSection() {
  return (
    <S.HeroContainer>
      <S.HeroInner>
        <S.ContentColumn>
          <S.Title>DIÁRIO DE BUGS</S.Title>
          <S.Subtitle>EXPLORE BUGS REAIS E VEJA OS CONCEITOS EM AÇÃO</S.Subtitle>
          <S.Description>
            Todo bug tem uma lição. Aqui estão as minhas. O que aprendi quebrando (e
            consertando) coisas. Explore cenários reais de bugs que aconteceram e veja
            como conceitos de React, TypeScript, React Native, CSS e outras
            tecnologias de front-end aparecem na prática.
          </S.Description>

          <S.TechList aria-label="Tecnologias abordadas">
            <S.TechLabel>JS</S.TechLabel>
            <S.TechSeparator aria-hidden="true" />
            <S.TechLabel>TS</S.TechLabel>
            <S.TechSeparator aria-hidden="true" />
            <S.ReactIconWrapper>
              <ReactAtomIcon />
            </S.ReactIconWrapper>
          </S.TechList>

          <S.Actions>
            <S.ActionLink to="/grafo">Explorar Bugs</S.ActionLink>
            <S.ActionButton type="button">Pesquisar</S.ActionButton>
          </S.Actions>
        </S.ContentColumn>

        <S.IllustrationColumn>
          <S.BugIllustration
            src={bugIllustration}
            alt="Ilustração de um besouro"
          />
        </S.IllustrationColumn>
      </S.HeroInner>
    </S.HeroContainer>
  );
}

export default HeroSection;
