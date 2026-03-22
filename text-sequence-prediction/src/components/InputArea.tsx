import { useRef, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CharacterCard } from './CharacterCard';
import { CandidatePanel } from './CandidatePanel';
import type { ProcessingPhase } from '../hooks/useProcessAnimation';

interface InputAreaProps {
  inputChars: string[];
  candidates: string[];
  processingIndex: number | null;
  processingPhase: ProcessingPhase;
  isAnimating: boolean;
  onAddChar: (char: string) => void;
  onDeleteChar: () => void;
  onHoverChar: (index: number | null) => void;
  highlightCandidate?: string | null;
}

export function InputArea({
  inputChars,
  candidates,
  processingIndex,
  isAnimating,
  onAddChar,
  onDeleteChar,
  onHoverChar,
  highlightCandidate,
}: InputAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const composingRef = useRef(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Backspace' && !isAnimating && !composingRef.current) {
        e.preventDefault();
        onDeleteChar();
      }
    },
    [isAnimating, onDeleteChar],
  );

  const handleCompositionStart = useCallback(() => {
    composingRef.current = true;
  }, []);

  const handleCompositionEnd = useCallback(
    (e: CompositionEvent) => {
      composingRef.current = false;
      const text = e.data;
      if (text) {
        for (const char of text) {
          if (/\p{Script=Han}/u.test(char)) {
            onAddChar(char);
          }
        }
      }
    },
    [onAddChar],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('keydown', handleKeyDown);
    el.addEventListener('compositionstart', handleCompositionStart);
    el.addEventListener('compositionend', handleCompositionEnd as EventListener);
    return () => {
      el.removeEventListener('keydown', handleKeyDown);
      el.removeEventListener('compositionstart', handleCompositionStart);
      el.removeEventListener('compositionend', handleCompositionEnd as EventListener);
    };
  }, [handleKeyDown, handleCompositionStart, handleCompositionEnd]);

  return (
    <div
      className="rounded-lg p-4"
      style={{ backgroundColor: 'var(--color-bg-secondary)', border: '1px solid var(--color-border-default)' }}
    >
      {/* 汉字卡片输入区 */}
      <div
        ref={containerRef}
        tabIndex={0}
        className="flex items-center gap-2 flex-wrap min-h-[56px] p-2 rounded-md outline-none cursor-text"
        style={{
          backgroundColor: 'var(--color-bg-primary)',
          border: '1px solid var(--color-border-default)',
        }}
        onClick={() => containerRef.current?.focus()}
      >
        <AnimatePresence mode="popLayout">
          {inputChars.map((char, i) => (
            <CharacterCard
              key={`${i}-${char}`}
              char={char}
              index={i}
              state={
                processingIndex === i
                  ? 'processing'
                  : processingIndex !== null && i < processingIndex
                    ? 'processed'
                    : i < inputChars.length - 1
                      ? 'processed'
                      : 'default'
              }
              isNew={i === inputChars.length - 1}
              onHover={onHoverChar}
            />
          ))}
        </AnimatePresence>
        {/* 闪烁光标 */}
        <div
          className="w-[2px] h-8 rounded-sm"
          style={{
            backgroundColor: 'var(--color-border-active)',
            animation: 'blink 0.8s step-end infinite',
          }}
        />
      </div>

      {/* 候选字面板 */}
      <div className="mt-3">
        <div className="text-xs mb-2" style={{ color: 'var(--color-text-secondary)' }}>
          候选字 (点击输入)
        </div>
        <CandidatePanel
          candidates={candidates}
          onSelect={onAddChar}
          disabled={isAnimating}
          highlightChar={highlightCandidate}
        />
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
