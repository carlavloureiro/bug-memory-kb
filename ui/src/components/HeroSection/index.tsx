import { Fragment, type ComponentType } from 'react';
import bugIllustration from '../../../assets/bug-png.png';
import * as S from './styles';

interface AnatomyTerm {
  label: string;
  side: 'left' | 'right' | 'top';
  top: number;
  anchorX: number;
  lineLength: number;
  delay: number;
}

interface TechItem {
  id: string;
  label: string;
  Icon?: ComponentType;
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
  {
    label: 'stack overflow',
    side: 'top',
    top: 27,
    anchorX: 50,
    lineLength: 100,
    delay: 1.35,
  },
];

const ATOM_ANGLES = [0, 60, 120] as const;
const SHIELD_OUTLINE_PATH = 'M4 3h16l-1.45 16.2L12 21l-6.55-1.8L4 3z';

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
      {ATOM_ANGLES.map((angle) => (
        <ellipse
          key={angle}
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform={angle === 0 ? undefined : `rotate(${angle} 12 12)`}
          stroke="currentColor"
          strokeWidth="1.4"
        />
      ))}
    </svg>
  );
}

function ShieldLogoIcon({ label, glyphPath }: { label: string; glyphPath: string }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={label}
      role="img"
    >
      <path
        d={SHIELD_OUTLINE_PATH}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d={glyphPath}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CssIcon() {
  return (
    <ShieldLogoIcon
      label="CSS"
      glyphPath="M8.5 7.5h7l-3.4 3.8h2.9l-.4 4.2-2.6.75-2.6-.75-.15-1.7"
    />
  );
}

function HtmlIcon() {
  return (
    <ShieldLogoIcon
      label="HTML"
      glyphPath="M15.6 7.5H8.7l.35 3.8h5.9l-.35 4.2-2.6.75-2.6-.75-.15-1.7"
    />
  );
}

function ViteIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Vite"
      role="img"
    >
      <path
        d="M10.2 6.48L3 5.2 12 21l9-15.8-5.6 1"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.6 2.2L9.3 11h3.3l-1.5 5.8 5.8-8.3h-3.4l1.1-6.3z"
        fill="currentColor"
      />
    </svg>
  );
}

const TECH_ITEMS: TechItem[] = [
  { id: 'js', label: 'JS' },
  { id: 'ts', label: 'TS' },
  { id: 'react', label: 'React', Icon: ReactAtomIcon },
  { id: 'css', label: 'CSS', Icon: CssIcon },
  { id: 'html', label: 'HTML', Icon: HtmlIcon },
  { id: 'vite', label: 'Vite', Icon: ViteIcon },
];

interface HeroSectionProps {
  onExploreClick?: () => void;
  onSearchClick?: () => void;
}

export function HeroSection({ onExploreClick, onSearchClick }: HeroSectionProps) {
  return (
    <S.HeroContainer>
      <S.HeroInner>
        <S.ContentColumn>
          <S.Title>BUGPEDIA</S.Title>
          <S.Subtitle>EXPLORE BUGS REAIS E VEJA OS CONCEITOS EM AÇÃO</S.Subtitle>
          <S.Description>
            O que aprendi quebrando (e consertando) coisas, para você aplicar nos seus projetos. Explore bugs reais, clique nos conceitos destacados e entenda como React, TypeScript, React Native, CSS e outras tecnologias de front-end ajudam a resolvê-los.
          </S.Description>

          <S.TechList aria-label="Tecnologias abordadas">
            {TECH_ITEMS.map((item, index) => (
              <Fragment key={item.id}>
                {index > 0 && <S.TechSeparator aria-hidden="true" />}
                {item.Icon ? (
                  <S.TechIconWrapper title={item.label}>
                    <item.Icon />
                  </S.TechIconWrapper>
                ) : (
                  <S.TechLabel>{item.label}</S.TechLabel>
                )}
              </Fragment>
            ))}
          </S.TechList>

          <S.Actions>
            <S.ActionButton type="button" onClick={onExploreClick}>
              Explorar Bugs
            </S.ActionButton>
            <S.ActionButton type="button" onClick={onSearchClick}>
              Pesquisar
            </S.ActionButton>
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
                <S.CalloutLine $side={term.side} $length={term.lineLength} />
              </S.AnatomyCallout>
            ))}
          </S.BeetleStage>
        </S.IllustrationColumn>
      </S.HeroInner>
    </S.HeroContainer>
  );
}

export default HeroSection;
