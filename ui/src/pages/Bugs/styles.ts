import styled, { keyframes } from 'styled-components';

export const PageContainer = styled.section`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  background-color: #F0EDDC;
  color: #111111;
  padding: 2.5rem 0 4.5rem;
  box-sizing: border-box;
`;

export const FolderTabsBar = styled.div`
  width: 100%;
  max-width: 1680px;
  margin: 0 auto;
  padding: 0 clamp(1rem, 2.2vw, 2.25rem);
  box-sizing: border-box;
`;

export const FolderTabsInner = styled.div`
  width: 100%;
  display: flex;
  align-items: flex-end;
  gap: 2rem;
  border-bottom: 1px solid #8E8A7B;

  @media (max-width: 640px) {
    gap: 1.5rem;
  }
`;

export const FolderTabButton = styled.button<{ $active: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.35rem 0.65rem;
  margin-bottom: -1px;
  border: none;
  border-bottom: 3px solid ${({ $active }) => ($active ? '#1B1B19' : 'transparent')};
  background: transparent;
  color: ${({ $active }) => ($active ? '#1B1B19' : '#57554B')};
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.9375rem;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  letter-spacing: 0.01em;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;

  &:hover {
    color: #1B1B19;
  }

  &:focus-visible {
    outline: 2px solid #1B1B19;
    outline-offset: 2px;
  }

  @media (max-width: 640px) {
    font-size: 0.875rem;
    padding: 0.25rem 0.25rem 0.6rem;
  }
`;

export const FolderTabLabel = styled.span`
  position: relative;
`;

export const SectionContent = styled.div`
  width: 100%;
  max-width: 1680px;
  margin: 0 auto;
  padding: 1.5rem clamp(1rem, 2.2vw, 2.25rem) 0;
  box-sizing: border-box;
`;

export const BugsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const BugRow = styled.article<{ $isDark: boolean }>`
  display: grid;
  grid-template-columns: 150px minmax(240px, 1fr) minmax(320px, 1.45fr);
  gap: 2.25rem;
  align-items: start;
  padding: 2.25rem 2rem;
  background-color: ${({ $isDark }) => ($isDark ? '#1B1B19' : 'transparent')};
  color: ${({ $isDark }) => ($isDark ? '#F0EDDC' : '#111111')};
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-1px);
  }

  @media (max-width: 960px) {
    grid-template-columns: 100px 1fr;
    gap: 1.25rem 1.75rem;
    padding: 1.75rem;
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 1.5rem 1.25rem;
  }
`;

export const BugNumber = styled.span`
  font-family: 'Clash Display', sans-serif;
  font-weight: 700;
  font-size: clamp(3.25rem, 5.2vw, 4.75rem);
  line-height: 0.86;
  letter-spacing: -0.02em;
  user-select: none;
`;

export const BugInfoColumn = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

export const BugTitleButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  text-align: left;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-weight: 500;
  font-size: 1.0625rem;
  line-height: 1.35;
  color: inherit;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
`;

export const BugMetaBlock = styled.div<{ $isDark: boolean }>`
  margin-top: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.75rem;
  line-height: 1.45;
  color: ${({ $isDark }) => ($isDark ? '#BEB9A6' : '#57554B')};
`;

export const BugMetaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.4rem;
`;

export const BugMetaLabel = styled.span`
  font-weight: 600;
`;

export const ConceptInlineButton = styled.button<{ $isDark: boolean }>`
  background: none;
  border: none;
  padding: 0;
  margin: 0;
  font-family: inherit;
  font-size: inherit;
  line-height: inherit;
  color: ${({ $isDark }) => ($isDark ? '#E4E0CF' : '#2B2A26')};
  text-decoration: underline;
  text-underline-offset: 2px;
  cursor: pointer;

  &:hover {
    color: ${({ $isDark }) => ($isDark ? '#FFFFFF' : '#000000')};
  }
`;

export const BugSymptomColumn = styled.div<{ $isDark: boolean }>`
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  line-height: 1.5;
  color: ${({ $isDark }) => ($isDark ? '#D6D2C2' : '#2B2A26')};
  min-width: 0;

  p {
    margin: 0 0 0.5rem;
  }

  p:last-child {
    margin-bottom: 0;
  }

  ul,
  ol {
    margin: 0;
    padding-left: 1.15rem;
  }

  li {
    margin-bottom: 0.2rem;
  }

  @media (max-width: 960px) and (min-width: 641px) {
    grid-column: 2;
  }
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
  max-width: 780px;
  max-height: 88vh;
  overflow-y: auto;
  background-color: #F0EDDC;
  color: #111111;
  border: 1.5px solid #111111;
  border-radius: 10px;
  box-shadow: 0 6px 0 #111111;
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

export const MainContent = styled.div`
  display: flex;
  flex: 1;
  gap: 1.5rem;
  min-height: 520px;
  position: relative;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

export const SidePanel = styled.aside`
  width: 450px;
  min-width: 420px;
  max-width: 480px;
  max-height: 680px;
  overflow-y: auto;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  box-sizing: border-box;

  @media (max-width: 900px) {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    max-height: 600px;
  }
`;

export const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
`;

export const Badge = styled.span<{ $isBug: boolean }>`
  display: inline-block;
  padding: 0.25rem 0.55rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  background-color: ${({ $isBug }) => ($isBug ? '#1B1B19' : '#57554B')};
  color: #F0EDDC;
  width: fit-content;
`;

export const CloseButton = styled.button`
  background: transparent;
  border: 1.5px solid #1B1B19;
  border-radius: 6px;
  padding: 0.3rem 0.7rem;
  cursor: pointer;
  color: #111111;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  font-weight: 500;

  &:hover {
    background-color: rgba(27, 27, 25, 0.08);
  }
`;

export const PanelTitle = styled.h2`
  font-family: 'Clash Display', sans-serif;
  font-weight: 600;
  font-size: 1.4rem;
  color: #111111;
  margin: 0;
  line-height: 1.25;
  word-break: break-word;
`;

export const MetadataSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #57554B;
  border-bottom: 1px solid #C8C3B0;
  padding-bottom: 0.875rem;
`;

export const MetadataItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #111111;

  span.label {
    color: #57554B;
    font-size: 0.8125rem;
    min-width: 55px;
  }
`;

export const ChipGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-top: 0.25rem;
`;

export const ChipLabel = styled.span`
  color: #57554B;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
`;

export const ChipList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
`;

export const Chip = styled.span`
  background-color: #EAE6D1;
  border: 1px solid #C8C3B0;
  border-radius: 4px;
  padding: 0.15rem 0.5rem;
  font-size: 0.75rem;
  color: #111111;
`;

export const ChipButton = styled.button`
  background-color: #1B1B19;
  border: 1px solid #1B1B19;
  border-radius: 4px;
  padding: 0.15rem 0.5rem;
  font-family: inherit;
  font-size: 0.75rem;
  color: #F0EDDC;
  cursor: pointer;

  &:hover {
    opacity: 0.85;
  }
`;

export const ContentSection = styled.div`
  display: flex;
  flex-direction: column;
  border-bottom: 1px solid #C8C3B0;
  padding-bottom: 1.25rem;
`;

export const ConnectedSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

export const ConnectedTitle = styled.h3`
  font-size: 0.9375rem;
  color: #111111;
  margin: 0;
`;

export const ConnectedList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const ConnectedItemButton = styled.button`
  background: transparent;
  border: 1px solid #C8C3B0;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  text-align: left;
  cursor: pointer;
  color: #111111;
  font-family: inherit;
  font-size: 0.875rem;
  transition: background-color 0.15s, border-color 0.15s;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  &:hover {
    background-color: #EAE6D1;
    border-color: #1B1B19;
  }
`;

export const ConnectedItemType = styled.span<{ $isBug: boolean }>`
  font-size: 0.75rem;
  color: ${({ $isBug }) => ($isBug ? '#1B1B19' : '#57554B')};
  font-weight: 600;
`;

export const EmptyConnected = styled.p`
  font-size: 0.875rem;
  color: #57554B;
  margin: 0;
`;

export const ListSection = styled.div`
  flex: 1;
  min-width: 0;
  align-self: start;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
`;

export const ListGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const ListGroupTitle = styled.h3`
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.accent};
  margin: 0;
`;

export const TextList = styled.ul`
  list-style: disc;
  padding-left: 1.25rem;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

export const TextListItem = styled.li`
  color: ${({ theme }) => theme.colors.text};
`;

export const TextLinkButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.9375rem;
  font-family: inherit;
  text-align: left;

  &:hover {
    opacity: 0.8;
  }
`;

export const StateContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 300px;
  border: 1px solid #C8C3B0;
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
`;

export const StateMessage = styled.p`
  font-size: 1.125rem;
  color: #111111;
  margin: 0;
`;

export const SearchSection = styled.section`
  margin-bottom: 2rem;
  padding: 1rem 1.25rem;
  border-radius: 23px;
  
  

  @media (max-width: 640px) {
    padding: 0.875rem 1rem;
  }
`;

export const SearchHeader = styled.div`
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 0.3rem;
  margin-bottom: 1.25rem;
`;

export const SearchTitle = styled.h2`
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1.8rem;
  font-weight: 700;
  line-height: 1.2;
  color: #1B1B19;
`;

export const SearchSubtitle = styled.p`
  margin: 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  font-weight: 200;
  line-height: 1.4;
  color: #1b1b19ae;
`;

export const SearchCloseButton = styled.button`
  background: none;
  border: 1px solid #1B1B19;
  padding: 0.35rem 0.75rem;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  color: #1B1B19;
  cursor: pointer;

  &:hover {
    background-color: #1B1B19;
    color: #F0EDDC;
  }
`;

export const SearchForm = styled.form`
  display: flex;
  align-items: stretch;
  gap: 0.5rem;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 0.75rem;
  }
`;

export const SearchInputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;

  @media (max-width: 640px) {
    flex: none;
    width: 100%;
  }
`;

export const SearchIcon = styled.span`
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #1B1B19;
  pointer-events: none;
`;

export const SearchInput = styled.input`
  -webkit-appearance: none;
  appearance: none;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 2.9rem;
  padding: 0 1rem 0 2.4rem;
  background-color: transparent;
  color: #111111;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.8125rem;
  font-weight: 300;
  border: 1px solid #1B1B19;
  border-radius: 8px;
  box-shadow: 0 0 2.5px rgba(27, 27, 25, 0.54);
  border-radius: 8px;

  @media (max-width: 640px) {
    border-radius: 8px;
  }

  &::placeholder {
    color: #1b1b19ae;
    font-weight: 200;
    opacity: 1;
  }

  &:focus {
    outline: 2px solid #1B1B19;
    outline-offset: 2px;
  }

  &:disabled {
    background-color: #EAE6D1;
    color: #57554B;
    cursor: not-allowed;
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

export const SearchSubmitButton = styled.button`
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-width: 9rem;
  height: 2.8rem;
  padding: 0 1.5rem;
   border-radius: 8px;
  border: 1.5px solid #1B1B19;
  background-color: #1B1B19;
  color: #F0EDDC;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    border-radius: 8px;
  }
`;

export const Spinner = styled.span`
  width: 0.95rem;
  height: 0.95rem;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: ${spin} 0.75s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 1.5s;
  }
`;

export const SearchStatus = styled.p`
  margin: 0.75rem 0 0;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.875rem;
  color: #57554B;

  &:empty {
    margin: 0;
  }
`;

export const SearchEmpty = styled.div`
  margin-top: 1.25rem;
  padding: 1.5rem;
  border: 1px dashed #1B1B19;
  text-align: center;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.9375rem;
  color: #1B1B19;
`;

export const RelevanceBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.6rem;
  border: 1px solid currentColor;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  width: fit-content;
  margin-bottom: 0.5rem;
`;