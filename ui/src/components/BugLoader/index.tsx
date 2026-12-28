import { useEffect, useRef, useState, type ReactNode } from 'react';
import bugLoading from '../../../assets/bug-loading.webp';
import * as S from './styles';
import { createPortal } from 'react-dom';

/** Só a animação, em preto para fundos claros. */
export function BugLoader({ size = 90, label = 'Carregando', theme }: { size?: number; label?: string; theme?: 'light' | 'dark' }) {
  return <img src={bugLoading} width={size} alt={label} style={{ filter: theme === 'light' ? 'invert(1)' : 'invert(-1)' }} />;
}

/** Mantém o loading visível por um tempo mínimo, para não "piscar". */
function useMinimumVisible(open: boolean, minDuration: number) {
  const [visible, setVisible] = useState(open);
  const shownAt = useRef(0);

  useEffect(() => {
    if (open) {
      shownAt.current = Date.now();
      setVisible(true);
      return;
    }
    const wait = Math.max(0, minDuration - (Date.now() - shownAt.current));
    const timer = window.setTimeout(() => setVisible(false), wait);
    return () => window.clearTimeout(timer);
  }, [open, minDuration]);

  return visible;
}

interface BugLoaderAreaProps {
  open: boolean;
  children: ReactNode;
  minDuration?: number;
  /** Chamado ao pressionar Esc. */
  onCancel?: () => void;
}

/** Tela inteira: esconde tudo e mostra só o besouro. */
export function BugLoaderScreen({ theme }: { theme?: 'light' | 'dark' }) {
  return createPortal(
    <S.Screen role="status">
      <BugLoader label="Carregando bug" theme={theme} />
    </S.Screen>,
    document.body,
  );
}

/** Escurece apenas o conteúdo envolvido e centraliza o besouro sobre ele. */
export function BugLoaderArea({ open, children, minDuration = 900, onCancel }: BugLoaderAreaProps) {
  const visible = useMinimumVisible(open, minDuration);

  useEffect(() => {
    if (!open || !onCancel) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  return (
    <div aria-busy={visible}>
      {visible && (
        <S.Center role="status">
          <BugLoader />
        </S.Center>
      )}
      <div hidden={visible}>{children}</div>
    </div>
  );
}