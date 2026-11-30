import styled from 'styled-components';

export const MarkdownWrapper = styled.div`
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 0.9375rem;
  line-height: 1.6;

  h1, h2, h3, h4, h5, h6 {
    color: ${({ theme }) => theme.colors.text};
    margin-top: 1.25rem;
    margin-bottom: 0.5rem;
    font-weight: 700;
  }

  h1 {
    font-size: 1.15rem;
  }

  /* Títulos ## como cabeçalhos pequenos em negrito (15 a 16px) */
  h2 {
    font-size: 1rem; /* 16px */
    letter-spacing: -0.01em;
  }

  h3 {
    font-size: 0.9375rem; /* 15px */
  }

  p {
    margin-top: 0;
    margin-bottom: 0.75rem;
    line-height: 1.6;
  }

  ul, ol {
    margin-top: 0;
    margin-bottom: 0.75rem;
    padding-left: 1.25rem;
  }

  li {
    margin-bottom: 0.25rem;
    line-height: 1.5;
  }

  blockquote {
    margin: 0.75rem 0;
    padding: 0.5rem 0.75rem;
    border-left: 3px solid ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.textMuted};
    font-style: italic;
    border-radius: 0 4px 4px 0;
  }

  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.875em;
    background-color: ${({ theme }) => theme.colors.background};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 4px;
    padding: 0.15em 0.35em;
    color: ${({ theme }) => theme.colors.text};
  }

  pre {
    background-color: ${({ theme }) => theme.colors.background};
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 6px;
    padding: 0.75rem;
    overflow-x: auto;
    margin: 0.75rem 0;

    code {
      background: none;
      border: none;
      padding: 0;
      font-size: 0.85rem;
    }
  }

  hr {
    border: none;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    margin: 1rem 0;
  }
`;

export const WikiLinkButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  color: ${({ theme }) => theme.colors.accent};
  font-weight: 500;
  text-decoration: underline;
  cursor: pointer;
  display: inline;

  &:hover {
    opacity: 0.85;
  }
`;

export const ExternalLink = styled.a`
  color: ${({ theme }) => theme.colors.accent};
  text-decoration: underline;

  &:hover {
    opacity: 0.85;
  }
`;

export const EmptyMessage = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-style: italic;
  font-size: 0.875rem;
  margin: 0.5rem 0;
`;
