import styled, { keyframes } from 'styled-components';

const LINE_COLOR = '#57554B';
const RULE_MUTED = 'rgba(87, 85, 75, 0.35)';
const BG_CREAM = '#f1eddd';
const INK = '#1a1a17';
const INK_STRONG = '#1a1a17';
const LABEL_MUTED = '#6B6A5E';

export const PageWrapper = styled.div`
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: ${BG_CREAM};
  color: ${INK};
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

export const DetailHeader = styled.header`
  flex-shrink: 0;
  width: 100%;
  padding: 1rem 0 0;
  box-sizing: border-box;
  background-color: ${BG_CREAM};
`;

export const BackRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 clamp(0.75rem, 1.5vw, 1.5rem);
`;

export const HeaderGrid = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: clamp(1.25rem, 2.4vw, 2.25rem);
  align-items: start;
  margin: 0.65rem clamp(1.75rem, 4.2vw, 4.5rem) 0;
  border-bottom: 1px solid ${LINE_COLOR};

  @media (max-width: 960px) {
    margin: 0.65rem clamp(1.25rem, 3.5vw, 2.5rem) 0;
  }

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 1rem;
    padding-bottom: 1.25rem;
  }
`;

export const HeaderMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
`;

export const BugNumber = styled.span`
  font-family: 'Clash Display', sans-serif;
  font-weight: 700;
  font-size: clamp(3.25rem, 5.2vw, 4.75rem);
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
  font-size: clamp(1.05rem, 1.6vw, 1.35rem);
  line-height: 1.25;
  letter-spacing: 0.01em;
  text-transform: uppercase;
  color: ${INK_STRONG};
  word-break: break-word;
`;

export const MetaColumns = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 0.9rem;
  }
`;

export const MetaColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: 0;
  padding: 0.1rem clamp(0.85rem, 1.5vw, 1.5rem) 1.25rem 0;

  & + & {
    border-left: 1px solid ${LINE_COLOR};
    padding-left: clamp(0.85rem, 1.5vw, 1.5rem);
  }

  &:last-child {
    padding-right: 0;
  }

  @media (max-width: 760px) {
    padding: 0;

    & + & {
      border-left: none;
      border-top: 1px solid ${RULE_MUTED};
      padding-left: 0;
      padding-top: 0.85rem;
    }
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
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.75rem;
  border: 1px solid ${INK_STRONG};
  border-radius: 6px;
  background-color: ${INK_STRONG};
  color: ${BG_CREAM};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.3;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;

  &:hover {
    background-color: #2B2B28;
    border-color: #2B2B28;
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

export const ContentPanel = styled.main`
  flex: 1;
  min-width: 0;
  background-color: ${BG_CREAM};
  color: ${INK};
  padding: 0 clamp(1.75rem, 4.2vw, 4.5rem);
  box-sizing: border-box;

  @media (max-width: 960px) {
    padding: 0 clamp(1.25rem, 3.5vw, 2.5rem);
  }
`;

export const IntroBlock = styled.div`
  padding: clamp(2rem, 3.8vw, 3.25rem) 0 1.75rem;
  border-bottom: 1px solid ${RULE_MUTED};
`;

export const SectionRow = styled.section`
  display: grid;
  grid-template-columns: minmax(140px, 22%) minmax(0, 1fr);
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

const slideInFromRight = keyframes`
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
`;

export const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(26, 26, 23, 0.5);
  z-index: 50;
`;

export const DrawerShell = styled.div<{ $width: number; $minimizedCount: number }>`
  position: fixed;
  top: 0;
  bottom: 0;
  right: ${({ $minimizedCount }) => $minimizedCount * 10}px;
  width: ${({ $width }) => $width}px;
  max-width: ${({ $minimizedCount }) => `calc(100vw - ${$minimizedCount * 10}px)`};
  height: 100vh;
  background-color: #f8f5e9;
  color: ${INK_STRONG};
  box-shadow: -8px 0 28px rgba(26, 26, 23, 0.16);
  display: flex;
  flex-direction: row;
  z-index: 60;
  animation: ${slideInFromRight} 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const DrawerResizeHandle = styled.div`
  width: 16px;
  flex-shrink: 0;
  height: 100%;
  background-color: transparent;
  cursor: col-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  user-select: none;

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: -3px;
  }
`;

export const ResizeGrip = styled.span<{ $color: string }>`
  display: block;
  width: 5px;
  height: 56px;
  border-radius: 999px;
  background-color: ${({ $color }) => $color};
  pointer-events: none;
  transition: transform 0.15s ease, filter 0.15s ease;

  ${DrawerResizeHandle}:hover & {
    transform: scaleY(1.1);
    filter: brightness(0.92);
  }
`;

export const DrawerBody = styled.div`
  flex: 1;
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  padding: 1.75rem 2.75rem 2.5rem 2.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-sizing: border-box;

  @media (max-width: 640px) {
    padding: 1.25rem 1.25rem 2rem;
  }
`;

export const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
`;

export const DrawerActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-left: auto;
`;

export const DrawerMinimizeButton = styled.button`
  width: 44px;
  height: 44px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background-color: transparent;
  color: ${INK_STRONG};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: rgba(26, 26, 23, 0.08);
  }

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: 2px;
  }
`;

export const ModalTitle = styled.h2`
  margin: 0;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid ${INK_STRONG};
  font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
  font-weight: 800;
  font-size: 38px;
  line-height: 1.1;
  color: ${INK_STRONG};
`;

export const DrawerMarkdown = styled.div`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 17px;
  line-height: 1.7;
  color: ${INK_STRONG};

  > div {
    font-size: 17px;
    line-height: 1.7;
    color: ${INK_STRONG};
  }

  p,
  li {
    font-size: 17px;
    line-height: 1.7;
    color: ${INK_STRONG};
  }
`;

export const ModalCloseButton = styled.button`
  height: 44px;
  background: transparent;
  border: 1px solid ${INK_STRONG};
  border-radius: 6px;
  padding: 0 1rem;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  color: ${INK_STRONG};
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;

  &:hover {
    background-color: ${INK_STRONG};
    color: #f8f5e9;
  }

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: 2px;
  }
`;

export const ModalConnectedItem = styled.button<{ $accentColor: string }>`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background-color: #ece7d4;
  border: none;
  border-bottom: 4px solid ${({ $accentColor }) => $accentColor};
  border-radius: 6px;
  color: ${INK_STRONG};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: filter 0.15s ease, transform 0.15s ease;

  &:hover {
    filter: brightness(0.96);
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 2px solid ${INK_STRONG};
    outline-offset: 2px;
  }
`;

export const MinimizedDock = styled.nav`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: row;
  align-items: stretch;
  z-index: 65;
  pointer-events: none;
`;

export const FolderNumber = styled.span`
  writing-mode: vertical-rl;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.06em;
  color: ${INK_STRONG};
  user-select: none;
  opacity: 0;
  transition: opacity 0.15s ease;
`;

export const FolderStripButton = styled.button<{ $color: string }>`
  pointer-events: auto;
  position: relative;
  width: 12px;
  height: 100vh;
  border: none;
  padding: 0 0 1.25rem;
  background-color: ${({ $color }) => $color};
  color: ${INK_STRONG};
  cursor: pointer;
  filter: drop-shadow(-3px 0 6px rgba(26, 26, 23, 0.14));
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  box-sizing: border-box;
  transition: width 0.2s cubic-bezier(0.22, 1, 0.36, 1);

  &:hover {
    width: 46px;

    ${FolderNumber} {
      opacity: 1;
    }
  }

  &:focus-visible {
    width: 46px;
    outline: 2px solid ${INK_STRONG};
    outline-offset: -3px;

    ${FolderNumber} {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const FolderTab = styled.span<{ $color: string; $top: number; $height: number }>`
  position: absolute;
  left: -30px;
  top: ${({ $top }) => $top}px;
  width: 42px;
  height: ${({ $height }) => $height}px;
  background-color: ${({ $color }) => $color};
  border-radius: 12px 0 0 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.65rem 0.25rem;
  box-sizing: border-box;
  overflow: hidden;
`;

export const FolderTabLabel = styled.span`
  writing-mode: vertical-rl;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 700;
  font-size: 13px;
  line-height: 1.1;
  color: ${INK_STRONG};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-height: 100%;
`;
