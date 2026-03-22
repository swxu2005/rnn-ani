import { ProbabilityChart } from './ProbabilityChart';
import { ContextBar } from './ContextBar';
import type { CharProbability } from '../hooks/usePredictionModel';

interface PredictionPanelProps {
  distribution: CharProbability[];
  inputChars: string[];
  highlightChar?: string | null;
  onHoverChar?: (char: string | null) => void;
}

export function PredictionPanel({ distribution, inputChars, highlightChar, onHoverChar }: PredictionPanelProps) {
  return (
    <div
      className="rounded-lg p-4"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border-default)',
      }}
    >
      <div className="text-sm mb-3" style={{ color: 'var(--color-text-secondary)' }}>
        下一个字的概率分布
      </div>

      {distribution.length > 0 ? (
        <ProbabilityChart
          distribution={distribution}
          highlightChar={highlightChar}
          onHoverChar={onHoverChar}
        />
      ) : (
        <div
          className="flex items-center justify-center"
          style={{ height: 180, color: 'var(--color-text-secondary)', fontSize: 14 }}
        >
          等待输入...
        </div>
      )}

      <ContextBar inputChars={inputChars} />
    </div>
  );
}
