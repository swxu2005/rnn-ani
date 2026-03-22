import { motion } from 'framer-motion';

interface CharacterCardProps {
  char: string;
  state: 'default' | 'processing' | 'processed';
  index: number;
  isNew?: boolean;
  onHover?: (index: number | null) => void;
}

export function CharacterCard({ char, state, index, isNew, onHover }: CharacterCardProps) {
  const borderColor =
    state === 'processing'
      ? 'var(--color-border-active)'
      : state === 'processed'
        ? 'var(--color-border-muted)'
        : 'var(--color-border-default)';

  const shadow =
    state === 'processing' ? '0 0 8px var(--color-border-active)' : 'none';

  return (
    <motion.div
      layout
      initial={isNew ? { scale: 0.5, opacity: 0, y: -20 } : false}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.5, opacity: 0, y: -20 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onMouseEnter={() => onHover?.(index)}
      onMouseLeave={() => onHover?.(null)}
      className="inline-flex items-center justify-center select-none"
      style={{
        width: 44,
        height: 48,
        borderRadius: 6,
        backgroundColor: 'var(--color-bg-secondary)',
        border: `1.5px solid ${borderColor}`,
        boxShadow: shadow,
        fontSize: 22,
        color: 'var(--color-text-primary)',
        fontFamily: "'Noto Sans SC', sans-serif",
        flexShrink: 0,
      }}
    >
      {char}
    </motion.div>
  );
}
