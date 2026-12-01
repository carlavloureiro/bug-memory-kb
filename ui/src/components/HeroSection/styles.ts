import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';

export const HeroContainer = styled.section`
  min-height: 100vh;
  width: 100%;
  background-color: #F0EDDC;
  color: #111111;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem clamp(1.5rem, 6vw, 5rem);
`;

export const HeroInner = styled.div`
  width: 100%;
  max-width: 1180px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: clamp(2rem, 5vw, 4.5rem);

  @media (max-width: 900px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 2.5rem;
  }
`;

export const ContentColumn = styled.div`
  flex: 1 1 auto;
  max-width: 580px;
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
`;

export const ReactIconWrapper = styled.span`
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

export const ActionLink = styled(Link)`
  ${sharedButtonStyles}
`;

export const ActionButton = styled.button`
  ${sharedButtonStyles}
`;

export const IllustrationColumn = styled.div`
  flex: 0 1 450px;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 900px) {
    width: 100%;
    flex: none;
  }
`;

export const BugIllustration = styled.img`
  width: 100%;
  max-width: 440px;
  height: auto;
  display: block;
  mix-blend-mode: multiply;
  user-select: none;

  @media (max-width: 900px) {
    max-width: 320px;
  }
`;
