import styled, { css, keyframes } from 'styled-components';

const fadeInCallout = keyframes`
  from {
    opacity: 0;
    transform: translateY(calc(-50% + 6px));
  }
  to {
    opacity: 1;
    transform: translateY(-50%);
  }
`;

export const HeroContainer = styled.section`
  min-height: 100vh;
  width: 100%;
  background-color: #F0EDDC;
  color: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem clamp(1.5rem, 6vw, 5rem);
  overflow-x: hidden;
`;

export const HeroInner = styled.div`
  width: 100%;
  max-width: 1200px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(2rem, 5vw, 4.5rem);

  @media (max-width: 960px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 3rem;
  }
`;

export const ContentColumn = styled.div`
  flex: 1 1 auto;
  max-width: 550px;
`;

export const Title = styled.h1`
  font-family: 'Clash Display', sans-serif;
  font-weight: 700;
  font-size: clamp(2.25rem, 4.2vw, 3.125rem);
  line-height: 1.05;
  letter-spacing: -0.01em;
  color: #000000;
  text-transform: uppercase;
  margin-bottom: 0.75rem;
`;

export const Subtitle = styled.p`
  font-family: 'Clash Display', sans-serif;
  font-weight: 500;
  font-size: clamp(0.95rem, 1.35vw, 1.125rem);
  line-height: 1.35;
  letter-spacing: 0.01em;
  color: #111111;
  text-transform: uppercase;
  margin-bottom: 1.5rem;
`;

export const Description = styled.p`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 400;
  font-size: 0.9375rem;
  line-height: 1.55;
  color: #1A1A1A;
  max-width: 525px;
  margin-bottom: 1.5rem;
`;

export const TechList = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 2rem;
  color: #111111;
`;

export const TechLabel = styled.span`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 0.875rem;
  letter-spacing: -0.02em;
  line-height: 1;
`;

export const TechSeparator = styled.span`
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background-color: #111111;
  display: inline-block;
  flex-shrink: 0;
`;

export const TechIconWrapper = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
`;

export const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
`;

const sharedButtonStyles = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 152px;
  height: 44px;
  padding: 0 1.5rem;
  background-color: #F0EDDC;
  color: #111111;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  font-weight: 500;
  text-decoration: none;
  border: 1.5px solid #111111;
  border-radius: 8px;
  box-shadow: 0 3px 0 #111111;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.12s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 0 #111111;
    background-color: #EAE6D1;
  }

  &:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 #111111;
  }
`;

export const ActionButton = styled.button`
  ${sharedButtonStyles}
`;

export const IllustrationColumn = styled.div`
  flex: 0 1 540px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4.5rem;

  @media (max-width: 960px) {
    width: 100%;
    flex: none;
    padding: 0 4rem;
  }

  @media (max-width: 640px) {
    padding: 0 2.5rem;
  }
`;

export const BeetleStage = styled.div`
  position: relative;
  width: 100%;
  max-width: 390px;

  @media (max-width: 640px) {
    max-width: 220px;
  }
`;

export const BugIllustration = styled.img`
  width: 100%;
  height: auto;
  display: block;
  mix-blend-mode: multiply;
  user-select: none;
`;

type CalloutSide = 'left' | 'right' | 'top';

const fadeInTopCallout = keyframes`
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

interface CalloutProps {
  $side: CalloutSide;
  $top: number;
  $anchorX: number;
  $delay: number;
}

export const AnatomyCallout = styled.div<CalloutProps>`
  position: absolute;
  top: ${({ $top }) => `${$top}%`};
  ${({ $side, $anchorX }) =>
    $side === 'left'
      ? css`
          right: ${100 - $anchorX}%;
          flex-direction: row;
        `
      : css`
          left: ${$anchorX}%;
          flex-direction: row-reverse;
        `}
  display: flex;
  align-items: center;
  opacity: 0;
  transform: translateY(-50%);
  animation: ${fadeInCallout} 0.6s ease-out forwards;
  animation-delay: ${({ $delay }) => `${$delay}s`};
  pointer-events: none;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    opacity: 1;
    transform: translateY(-50%);
  }

  ${({ $side, $top }) =>
    $side === 'top' &&
    css`
      flex-direction: column;
      top: auto;
      bottom: ${100 - $top}%;
      transform: none;
      translate: -50% 0;
      animation-name: ${fadeInTopCallout};

      @media (prefers-reduced-motion: reduce) {
        transform: none;
      }
    `}
`;

export const CalloutBox = styled.span`
  display: inline-block;
  padding: 0.35rem 0.65rem;
  background-color: #F0EDDC;
  border: 1px solid #8A877B;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 400;
  line-height: 1.2;
  color: #2B2A26;
  white-space: nowrap;

  @media (max-width: 640px) {
    padding: 0.2rem 0.4rem;
    font-size: 0.625rem;
  }
`;

export const CalloutLine = styled.span<{ $side: CalloutSide; $length: number }>`
  display: block;
  width: ${({ $length }) => `${$length}px`};
  height: 1px;
  background-color: #8A877B;
  flex-shrink: 0;

  @media (max-width: 640px) {
    width: ${({ $length }) => `${Math.max(18, Math.round($length * 0.35))}px`};
  }

  ${({ $side, $length }) =>
    $side === 'top' &&
    css`
      width: 1px;
      height: ${$length}px;

      @media (max-width: 640px) {
        width: 1px;
        height: ${Math.max(18, Math.round($length * 0.35))}px;
      }
    `}
`;