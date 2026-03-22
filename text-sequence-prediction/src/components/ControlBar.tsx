import { motion } from 'framer-motion';
import { DEMO_SEQUENCES, AUTO_DEMO_SEQUENCES } from '../data/demoSequences';
import type { DemoSequence } from '../data/demoSequences';
import type { DemoMode } from '../hooks/useAutoDemo';

interface ControlBarProps {
  onClear: () => void;
  onPlaySequence: (sequence: DemoSequence, mode: DemoMode) => void;
  onPlayAutoDemo: (sequences: DemoSequence[]) => void;
  onCancel: () => void;
  isPlaying: boolean;
}

const BTN_BASE =
  'px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer select-none';

export function ControlBar({
  onClear,
  onPlaySequence,
  onPlayAutoDemo,
  onCancel,
  isPlaying,
}: ControlBarProps) {
  if (isPlaying) {
    return (
      <div
        className="rounded-lg px-4 py-3 flex items-center justify-center gap-4"
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border-default)',
        }}
      >
        <span style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>演示播放中...</span>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onCancel}
          className={BTN_BASE}
          style={{
            backgroundColor: '#7f1d1d',
            color: '#fca5a5',
            border: '1px solid #991b1b',
          }}
        >
          停止
        </motion.button>
      </div>
    );
  }

  return (
    <div
      className="rounded-lg px-4 py-3 flex items-center gap-2 flex-wrap"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border-default)',
      }}
    >
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClear}
        className={BTN_BASE}
        style={{
          backgroundColor: 'var(--color-bg-tertiary)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border-candidate)',
        }}
      >
        清空
      </motion.button>

      <div className="w-px h-6 mx-1" style={{ backgroundColor: 'var(--color-border-default)' }} />

      {Object.entries(DEMO_SEQUENCES).map(([key, seq]) => (
        <motion.button
          key={key}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPlaySequence(seq, 'example')}
          className={BTN_BASE}
          style={{
            backgroundColor: 'var(--color-bg-tertiary)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border-candidate)',
          }}
        >
          {seq.label}
        </motion.button>
      ))}

      <div className="w-px h-6 mx-1" style={{ backgroundColor: 'var(--color-border-default)' }} />

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onPlayAutoDemo(AUTO_DEMO_SEQUENCES)}
        className={BTN_BASE}
        style={{
          backgroundColor: '#1e3a5f',
          color: '#93c5fd',
          border: '1px solid #2563eb',
        }}
      >
        自动演示
      </motion.button>
    </div>
  );
}
