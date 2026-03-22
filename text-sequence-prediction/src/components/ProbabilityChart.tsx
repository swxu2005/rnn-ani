import { motion, AnimatePresence } from 'framer-motion';
import type { CharProbability } from '../hooks/usePredictionModel';

interface ProbabilityChartProps {
  distribution: CharProbability[];
  highlightChar?: string | null;
  onHoverChar?: (char: string | null) => void;
}

const BAR_W = 48;
const BAR_GAP = 8;
const MAX_BAR_H = 120;
const CHART_H = 180;

export function ProbabilityChart({ distribution, highlightChar, onHoverChar }: ProbabilityChartProps) {
  const top8 = distribution.slice(0, 8);
  const otherProb = distribution.slice(8).reduce((s, d) => s + d.probability, 0);
  const totalWidth = top8.length * (BAR_W + BAR_GAP) + (otherProb > 0 ? BAR_W + BAR_GAP : 0) + 20;

  return (
    <div className="overflow-x-auto">
      <svg
        width={Math.max(totalWidth, 200)}
        height={CHART_H}
        viewBox={`0 0 ${Math.max(totalWidth, 200)} ${CHART_H}`}
        className="block"
      >
        <AnimatePresence>
          {top8.map((item, i) => {
            const x = 10 + i * (BAR_W + BAR_GAP);
            const barH = item.probability * MAX_BAR_H;
            const y = CHART_H - 40 - barH;
            const isTop = i === 0;
            const isHighlighted = highlightChar === item.char;

            return (
              <motion.g
                key={item.char}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onMouseEnter={() => onHoverChar?.(item.char)}
                onMouseLeave={() => onHoverChar?.(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* 柱子 */}
                <motion.rect
                  x={x}
                  width={BAR_W}
                  rx={4}
                  initial={{ y: CHART_H - 40, height: 0 }}
                  animate={{
                    y,
                    height: barH,
                    fill: isTop || isHighlighted ? 'var(--color-cell-blue)' : '#334155',
                    filter: isHighlighted ? 'drop-shadow(0 0 4px rgba(59,130,246,0.4))' : 'none',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                />
                {/* 概率标签 */}
                <motion.text
                  x={x + BAR_W / 2}
                  textAnchor="middle"
                  fill="var(--color-text-secondary)"
                  fontSize={12}
                  fontFamily="sans-serif"
                  initial={{ y: CHART_H - 42 }}
                  animate={{ y: y - 6 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                >
                  {Math.round(item.probability * 100)}%
                </motion.text>
                {/* 汉字标签 */}
                <text
                  x={x + BAR_W / 2}
                  y={CHART_H - 16}
                  textAnchor="middle"
                  fill="var(--color-text-primary)"
                  fontSize={16}
                  fontFamily="'Noto Sans SC', sans-serif"
                >
                  {item.char}
                </text>
              </motion.g>
            );
          })}

          {/* 其他 */}
          {otherProb > 0 && (
            <g>
              <rect
                x={10 + top8.length * (BAR_W + BAR_GAP)}
                y={CHART_H - 40 - otherProb * MAX_BAR_H}
                width={BAR_W}
                height={otherProb * MAX_BAR_H}
                rx={4}
                fill="#1e293b"
                stroke="var(--color-border-default)"
                strokeWidth={1}
              />
              <text
                x={10 + top8.length * (BAR_W + BAR_GAP) + BAR_W / 2}
                y={CHART_H - 16}
                textAnchor="middle"
                fill="var(--color-text-secondary)"
                fontSize={11}
                fontFamily="'Noto Sans SC', sans-serif"
              >
                其他
              </text>
              <text
                x={10 + top8.length * (BAR_W + BAR_GAP) + BAR_W / 2}
                y={CHART_H - 40 - otherProb * MAX_BAR_H - 6}
                textAnchor="middle"
                fill="var(--color-text-secondary)"
                fontSize={12}
              >
                {Math.round(otherProb * 100)}%
              </text>
            </g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  );
}
