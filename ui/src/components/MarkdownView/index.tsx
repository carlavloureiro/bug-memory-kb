import Markdown, { defaultUrlTransform } from 'react-markdown';
import * as S from './styles';

interface MarkdownViewProps {
  body?: string;
  onSelectNote: (id: string) => void;
}

export function MarkdownView({ body, onSelectNote }: MarkdownViewProps) {
  if (!body || body.trim() === '') {
    return <S.EmptyMessage>Esta nota ainda não tem conteúdo.</S.EmptyMessage>;
  }

  const customUrlTransform = (url: string) => {
    if (url.startsWith('wikilink:')) {
      return url;
    }
    return defaultUrlTransform(url);
  };

  return (
    <S.MarkdownWrapper>
      <Markdown
        urlTransform={customUrlTransform}
        components={{
          a: ({ href, children }) => {
            if (href && href.startsWith('wikilink:')) {
              const noteId = href.replace(/^wikilink:/, '');
              return (
                <S.WikiLinkButton
                  type="button"
                  onClick={() => onSelectNote(noteId)}
                >
                  {children}
                </S.WikiLinkButton>
              );
            }
            return (
              <S.ExternalLink
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {children}
              </S.ExternalLink>
            );
          },
        }}
      >
        {body}
      </Markdown>
    </S.MarkdownWrapper>
  );
}
