import { motion, AnimatePresence } from 'framer-motion';

interface CandidatePanelProps {
  candidates: string[];
  onSelect: (char: string) => void;
  disabled: boolean;
  highlightChar?: string | null;
}

export function CandidatePanel({ candidates, onSelect, disabled, highlightChar }: CandidatePanelProps) {
  return (
    <div className="flex gap-2 flex-wrap">
      <AnimatePresence mode="popLayout">
        {candidates.map((char) => (
          <motion.button
            key={char}
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            onClick={() => !disabled && onSelect(char)}
            disabled={disabled}
            className="inline-flex items-center justify-center select-none cursor-pointer transition-colors"
            style={{
              width: 44,
              height: 48,
              borderRadius: 6,
              backgroundColor: highlightChar === char ? 'var(--color-bg-secondary)' : 'var(--color-bg-tertiary)',
              border: `1.5px solid ${highlightChar === char ? 'var(--color-border-active)' : 'var(--color-border-candidate)'}`,
              fontSize: 22,
              color: 'var(--color-text-primary)',
              fontFamily: "'Noto Sans SC', sans-serif",
              opacity: disabled ? 0.5 : 1,
              flexShrink: 0,
            }}
            whileHover={disabled ? {} : {
              borderColor: 'var(--color-border-active)',
              backgroundColor: 'var(--color-bg-secondary)',
            }}
            whileTap={disabled ? {} : { scale: 0.95 }}
          >
            {char}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
