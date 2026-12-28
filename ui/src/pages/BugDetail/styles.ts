import styled from 'styled-components';

const LINE_COLOR = '#57554B';
const RULE_MUTED = 'rgba(87, 85, 75, 0.35)';
const BG_CREAM = '#F0EDDC';
const INK = '#1B1B19';
const INK_STRONG = '#111111';
const LABEL_MUTED = '#6B6A5E';

export const PageWrapper = styled.div`
  height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: ${BG_CREAM};
  color: ${INK};
  overflow: hidden;

  @media (max-width: 960px) {
    height: auto;
    min-height: 100vh;
    overflow: visible;
  }
`;

export const TopBar = styled.header`
  width: 100%;
  min-height: 4rem;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0.75rem clamp(1.25rem, 2.2vw, 2rem);
  box-sizing: border-box;
`;

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.35rem 0.45rem;
  margin-left: -0.45rem;
  background: none;
  border: none;
  color: ${INK_STRONG};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 6px;
  transition: opacity 0.15s ease, transform 0.15s ease;

  &:hover {
    opacity: 0.7;
    transform: translateX(-2px);
  }

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: 2px;
  }
`;

export const LayoutGrid = styled.main`
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(250px, 27%) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);

  @media (max-width: 960px) {
    height: auto;
    min-height: 100vh;
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
`;

export const LeftColumn = styled.aside`
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  border-right: 1px solid ${LINE_COLOR};
  min-width: 0;

  @media (max-width: 960px) {
    height: auto;
    overflow-y: visible;
    border-right: none;
    border-bottom: 1px solid ${LINE_COLOR};
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }

  @media (max-width: 700px) {
    display: flex;
  }
`;

export const IdentityCell = styled.div`
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.1rem;
  padding: 1.25rem clamp(1.25rem, 2.2vw, 2rem) 1.75rem;
  border-bottom: 1px solid ${LINE_COLOR};

  @media (max-width: 960px) {
    grid-column: 1 / -1;
  }
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  width: 100%;
`;

export const BugNumber = styled.span`
  font-family: 'Clash Display', sans-serif;
  font-weight: 700;
  font-size: clamp(2.5rem, 3.8vw, 3.4rem);
  line-height: 0.85;
  letter-spacing: -0.02em;
  color: #000000;
  flex-shrink: 0;
  user-select: none;
`;

export const BugTitle = styled.h1`
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 600;
  font-size: clamp(0.95rem, 1.35vw, 1.2rem);
  line-height: 1.25;
  letter-spacing: 0.01em;
  text-transform: uppercase;
  color: ${INK_STRONG};
  word-break: break-word;
`;

export const MetaList = styled.dl`
  margin: 0.25rem 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.1rem;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.78rem;
  line-height: 1.4;
  color: #4A483F;
`;

export const MetaPair = styled.div`
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;

  dt {
    font-weight: 600;
    color: ${INK};
    font-size: 0.78rem;
  }

  dd {
    margin: 0;
  }
`;

export const Badge = styled.span`
  display: inline-block;
  padding: 0.15rem 0.45rem;
  border-radius: 3px;
  background-color: ${INK};
  color: ${BG_CREAM};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
`;

export const LeftCell = styled.div`
  flex: 1 0 auto;
  padding: 1.35rem clamp(1.25rem, 2.2vw, 2rem);
  border-bottom: 1px solid ${LINE_COLOR};
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  min-width: 0;

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 960px) and (min-width: 701px) {
    flex: none;
    border-bottom: none;
    border-right: 1px solid ${LINE_COLOR};

    &:last-child {
      border-right: none;
    }
  }

  @media (max-width: 700px) {
    flex: none;
  }
`;

export const CellLabel = styled.span`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${LABEL_MUTED};
`;

export const ChipList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
`;

export const Chip = styled.span`
  display: inline-block;
  padding: 0.25rem 0.6rem;
  border: 1px solid rgba(27, 27, 25, 0.35);
  border-radius: 4px;
  background-color: transparent;
  color: ${INK};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8rem;
  line-height: 1.3;
`;

export const ConceptChipButton = styled.button`
  display: inline-block;
  padding: 0.25rem 0.6rem;
  border: 1px solid rgba(27, 27, 25, 0.35);
  border-radius: 4px;
  background-color: transparent;
  color: ${INK};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8rem;
  line-height: 1.3;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;

  &:hover {
    background-color: ${INK};
    border-color: ${INK};
    color: ${BG_CREAM};
  }

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: 2px;
  }
`;

export const EmptyMetaText = styled.span`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8rem;
  color: ${LABEL_MUTED};
  font-style: italic;
`;

export const ContentPanel = styled.div`
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  background-color: ${BG_CREAM};
  color: ${INK};
  padding: 0 clamp(1.75rem, 4.2vw, 4.5rem);
  box-sizing: border-box;

  @media (max-width: 960px) {
    height: auto;
    overflow-y: visible;
    padding: 0 clamp(1.25rem, 3.5vw, 2.5rem);
  }
`;

export const IntroBlock = styled.div`
  padding: clamp(2rem, 3.8vw, 3.25rem) 0 1.75rem;
  border-bottom: 1px solid ${RULE_MUTED};
`;

export const SectionRow = styled.section`
  display: grid;
  grid-template-columns: minmax(160px, 28%) minmax(0, 1fr);
  gap: clamp(1.25rem, 3vw, 3.5rem);
  align-items: start;
  padding: clamp(2rem, 3.8vw, 3.25rem) 0;
  border-bottom: 1px solid ${RULE_MUTED};

  &:last-child {
    border-bottom: none;
    padding-bottom: clamp(3rem, 5vw, 4.5rem);
  }

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 1.25rem;
    padding: 1.75rem 0;
  }
`;

export const SectionHeadingGroup = styled.div`
  position: sticky;
  top: clamp(2rem, 3.8vw, 3.25rem);
  align-self: start;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;

  @media (max-width: 760px) {
    position: static;
    top: auto;
  }
`;

export const SectionHeading = styled.h2`
  margin: 0;
  font-family: 'Clash Display', 'Plus Jakarta Sans', sans-serif;
  font-size: clamp(1.2rem, 1.8vw, 1.55rem);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: 0.015em;
  text-transform: uppercase;
  color: ${INK_STRONG};
  overflow-wrap: break-word;
`;

export const SectionAccentRule = styled.span`
  display: block;
  width: 2.25rem;
  height: 3px;
  background-color: ${LINE_COLOR};
  margin-top: 0.85rem;
`;

export const SectionContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
`;

export const PanelMarkdown = styled.div`
  > div {
    color: ${INK};
    font-family: 'Plus Jakarta Sans', sans-serif;
    font-size: 0.96875rem;
    line-height: 1.7;
  }

  h1,
  h2,
  h3,
  h4,
  h5,
  h6 {
    color: ${INK_STRONG};
    max-width: 68ch;
  }

  p {
    color: ${INK};
    margin-bottom: 1rem;
    line-height: 1.7;
    max-width: 68ch;
  }

  p:last-child,
  ul:last-child,
  ol:last-child,
  pre:last-child,
  blockquote:last-child {
    margin-bottom: 0;
  }

  ul,
  ol {
    margin-bottom: 1rem;
    padding-left: 1.35rem;
    max-width: 68ch;
  }

  li {
    color: ${INK};
    margin-bottom: 0.55rem;
    line-height: 1.65;
  }

  li:last-child {
    margin-bottom: 0;
  }

  a,
  button {
    color: ${INK_STRONG};
    font-weight: 600;
    text-underline-offset: 3px;
  }

  code {
    background-color: rgba(27, 27, 25, 0.06);
    border-color: rgba(27, 27, 25, 0.16);
    color: ${INK_STRONG};
  }

  pre {
    background-color: ${INK};
    border-color: ${INK};
    padding: 1rem 1.15rem;
    border-radius: 8px;
    width: 100%;
    box-sizing: border-box;
    overflow: visible;
    white-space: pre-wrap;
    overflow-wrap: break-word;

    code {
      background: none;
      border: none;
      color: ${BG_CREAM};
      font-size: 0.85rem;
      white-space: inherit;
      overflow-wrap: inherit;
    }
  }

  blockquote {
    border-left-color: ${INK_STRONG};
    background-color: rgba(27, 27, 25, 0.05);
    color: ${INK};
    max-width: 68ch;
  }

  hr {
    border-top-color: ${RULE_MUTED};
  }
`;

export const ConnectedSection = styled.div<{ $hasMarkdown?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding-top: ${({ $hasMarkdown }) => ($hasMarkdown ? '1.25rem' : '0')};
  border-top: ${({ $hasMarkdown }) =>
    $hasMarkdown ? `1px solid ${RULE_MUTED}` : 'none'};
`;

export const ConnectedTitle = styled.h3`
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.82rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: ${INK_STRONG};
`;

export const ConnectedList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const ConnectedItemButton = styled.button`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: rgba(250, 248, 244, 0.6);
  border: 1px solid rgba(27, 27, 25, 0.25);
  border-radius: 6px;
  color: ${INK_STRONG};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;

  &:hover {
    background-color: #FAF8F4;
    border-color: ${INK_STRONG};
  }

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: 2px;
  }
`;

export const ConnectedItemType = styled.span<{ $isBug: boolean }>`
  padding: 0.15rem 0.5rem;
  border-radius: 3px;
  background-color: ${({ $isBug }) => ($isBug ? INK : '#4A483F')};
  color: ${BG_CREAM};
  font-size: 0.68rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  flex-shrink: 0;
`;

export const EmptyPanelText = styled.p`
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.9375rem;
  font-style: italic;
  color: ${INK};
`;

export const NotFoundContainer = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 3rem 1.5rem;
  text-align: center;
`;

export const NotFoundTitle = styled.h1`
  margin: 0;
  font-family: 'Clash Display', 'Plus Jakarta Sans', sans-serif;
  font-size: 1.75rem;
  color: ${INK_STRONG};
`;

export const NotFoundMessage = styled.p`
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.95rem;
  color: #4A483F;
`;

export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(17, 17, 17, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  z-index: 50;
`;

export const ModalDialog = styled.div`
  width: 100%;
  max-width: 720px;
  max-height: 86vh;
  overflow-y: auto;
  background-color: ${BG_CREAM};
  color: ${INK_STRONG};
  border: 1.5px solid ${INK_STRONG};
  border-radius: 10px;
  box-shadow: 0 6px 0 ${INK_STRONG};
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-sizing: border-box;

  @media (max-width: 640px) {
    padding: 1.25rem;
    max-height: 92vh;
  }
`;

export const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
`;

export const ModalTitle = styled.h2`
  margin: 0;
  font-family: 'Clash Display', 'Plus Jakarta Sans', sans-serif;
  font-size: 1.4rem;
  color: ${INK_STRONG};
`;

export const ModalCloseButton = styled.button`
  background: none;
  border: 1px solid ${INK};
  border-radius: 6px;
  padding: 0.3rem 0.75rem;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  color: ${INK};
  cursor: pointer;

  &:hover {
    background-color: ${INK};
    color: ${BG_CREAM};
  }
`;

export const ModalConnectedItem = styled.button`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  background-color: #FAF8F4;
  border: 1px solid #C8C3B0;
  border-radius: 6px;
  color: ${INK_STRONG};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.875rem;
  text-align: left;
  cursor: pointer;

  &:hover {
    border-color: ${INK_STRONG};
  }
`;
