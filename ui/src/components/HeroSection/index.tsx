import bugIllustration from '../../../assets/bug-png.png';
import * as S from './styles';

interface AnatomyTerm {
  label: string;
  side: 'left' | 'right';
  top: number;
  anchorX: number;
  lineLength: number;
  delay: number;
}

const ANATOMY_TERMS: AnatomyTerm[] = [
  {
    label: 'stale closure',
    side: 'left',
    top: 39.5,
    anchorX: 38.8,
    lineLength: 124,
    delay: 0.15,
  },
  {
    label: 'race condition',
    side: 'right',
    top: 26.5,
    anchorX: 69.2,
    lineLength: 100,
    delay: 0.45,
  },
  {
    label: 'memory leak',
    side: 'left',
    top: 78.5,
    anchorX: 29,
    lineLength: 62,
    delay: 0.75,
  },
  {
    label: 'infinite loop',
    side: 'right',
    top: 64.5,
    anchorX: 78.8,
    lineLength: 64,
    delay: 1.05,
  },
];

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
          <S.BeetleStage>
            <S.BugIllustration
              src={bugIllustration}
              alt="Ilustração de um besouro"
            />
            {ANATOMY_TERMS.map((term) => (
              <S.AnatomyCallout
                key={term.label}
                $side={term.side}
                $top={term.top}
                $anchorX={term.anchorX}
                $delay={term.delay}
                aria-hidden="true"
              >
                <S.CalloutBox>{term.label}</S.CalloutBox>
                <S.CalloutLine $length={term.lineLength} />
              </S.AnatomyCallout>
            ))}
          </S.BeetleStage>
        </S.IllustrationColumn>
      </S.HeroInner>
    </S.HeroContainer>
  );
}

export default HeroSection;
