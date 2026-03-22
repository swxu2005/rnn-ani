import { motion } from 'framer-motion';

interface ContextBarProps {
  inputChars: string[];
  maxChars?: number;
}

export function ContextBar({ inputChars, maxChars = 10 }: ContextBarProps) {
  const progress = Math.min(inputChars.length / maxChars, 1);

  return (
    <div className="mt-3">
      <div className="flex items-center gap-2 mb-1">
        <span style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>上下文信息量</span>
        <span style={{ color: 'var(--color-text-secondary)', fontSize: 12 }}>
          {inputChars.length > 0 ? `${Math.round(progress * 100)}%` : ''}
        </span>
      </div>
      <div
        className="h-3 rounded-full overflow-hidden flex"
        style={{ backgroundColor: 'var(--color-bg-primary)' }}
      >
        {inputChars.map((char, i) => {
          const segWidth = (1 / maxChars) * 100;
          const hue = 30 + i * 8;
          return (
            <motion.div
              key={`${i}-${char}`}
              initial={{ width: 0 }}
              animate={{ width: `${segWidth}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full"
              style={{
                backgroundColor: `hsl(${hue}, 85%, ${55 - i * 3}%)`,
                flexShrink: 0,
              }}
              title={char}
            />
          );
        })}
      </div>
      {inputChars.length > 0 && (
        <div className="flex gap-1 mt-1">
          {inputChars.map((char, i) => (
            <span
              key={`label-${i}`}
              style={{
                color: 'var(--color-text-secondary)',
                fontSize: 11,
                width: `${(1 / maxChars) * 100}%`,
                textAlign: 'center',
                flexShrink: 0,
              }}
            >
              {char}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
