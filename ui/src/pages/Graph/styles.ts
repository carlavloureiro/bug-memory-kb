import styled from 'styled-components';
import { Link } from 'react-router-dom';

export const PageContainer = styled.main`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 1.5rem;
  max-width: 100vw;
  margin: 0 auto;
  box-sizing: border-box;
`;

export const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

export const HeaderTitle = styled.h1`
  font-size: 1.75rem;
  color: ${({ theme }) => theme.colors.accent};
  margin: 0;
`;

export const BackLink = styled(Link)`
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: none;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;

  &:hover {
    text-decoration: underline;
  }
`;

export const MainContent = styled.div`
  display: flex;
  flex: 1;
  gap: 1.5rem;
  min-height: 550px;
  position: relative;

  @media (max-width: 900px) {
    flex-direction: column;
  }
`;

export const GraphArea = styled.div`
  flex: 1;
  min-height: 550px;
  display: flex;
  flex-direction: column;
`;

export const SidePanel = styled.aside`
  width: 340px;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  @media (max-width: 900px) {
    width: 100%;
  }
`;

export const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
`;

export const PanelTitle = styled.h2`
  font-size: 1.15rem;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
  word-break: break-word;
`;

export const CloseButton = styled.button`
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 4px;
  padding: 0.25rem 0.5rem;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.8125rem;

  &:hover {
    background-color: ${({ theme }) => theme.colors.background};
  }
`;

export const Badge = styled.span<{ $isBug: boolean }>`
  display: inline-block;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  background-color: ${({ $isBug, theme }) => ($isBug ? theme.colors.accent : theme.colors.text)};
  color: ${({ theme }) => theme.colors.background};
  width: fit-content;
`;

export const PanelMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const ConnectedSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
`;

export const ConnectedTitle = styled.h3`
  font-size: 0.9375rem;
  color: ${({ theme }) => theme.colors.text};
  margin: 0;
`;

export const ConnectedList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 320px;
  overflow-y: auto;
`;

export const ConnectedItemButton = styled.button`
  background: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  text-align: left;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  font-family: inherit;
  font-size: 0.875rem;
  transition: background-color 0.15s, border-color 0.15s;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;

  &:hover {
    background-color: ${({ theme }) => theme.colors.background};
    border-color: ${({ theme }) => theme.colors.accent};
  }
`;

export const ConnectedItemType = styled.span<{ $isBug: boolean }>`
  font-size: 0.75rem;
  color: ${({ $isBug, theme }) => ($isBug ? theme.colors.accent : theme.colors.textMuted)};
`;

export const EmptyConnected = styled.p`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.textMuted};
  margin: 0;
`;

export const AccessibleDetails = styled.details`
  margin-top: 1.5rem;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 1rem 1.25rem;
`;

export const AccessibleSummary = styled.summary`
  font-weight: 600;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  user-select: none;
`;

export const ListSection = styled.div`
  margin-top: 1rem;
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
  min-height: 400px;
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 2rem;
  text-align: center;
`;

export const StateMessage = styled.p<{ $isError?: boolean }>`
  font-size: 1.125rem;
  color: ${({ $isError, theme }) => ($isError ? theme.colors.accent : theme.colors.text)};
  margin: 0;
`;
