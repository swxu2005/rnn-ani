import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ProcessingPhase } from '../hooks/useProcessAnimation';
import type { PredictionResult } from '../hooks/usePredictionModel';

interface RNNProcessViewProps {
  inputChars: string[];
  predictions: PredictionResult[];
  processingIndex: number | null;
  processingPhase: ProcessingPhase;
  hoveredCharIndex: number | null;
}

const CELL_W = 80;
const CELL_H = 50;
const CARD_SIZE = 36;
const GAP = 32;
const STEP_W = CELL_W + GAP;
const ARROW_LEN = GAP;

export function RNNProcessView({
  inputChars,
  predictions,
  processingIndex,
  processingPhase,
  hoveredCharIndex,
}: RNNProcessViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        left: scrollRef.current.scrollWidth,
        behavior: 'smooth',
      });
    }
  }, [inputChars.length]);

  if (inputChars.length === 0) {
    return (
      <div
        className="rounded-lg p-4 flex items-center justify-center"
        style={{
          backgroundColor: 'var(--color-bg-secondary)',
          border: '1px solid var(--color-border-default)',
          minHeight: 200,
        }}
      >
        <span style={{ color: 'var(--color-text-secondary)', fontSize: 14 }}>
          输入汉字后，此处将展示 RNN 逐步处理的过程
        </span>
      </div>
    );
  }

  const totalWidth = inputChars.length * STEP_W + 40;

  return (
    <div
      className="rounded-lg p-4"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border-default)',
      }}
    >
      <div ref={scrollRef} className="overflow-x-auto pb-2" style={{ scrollbarWidth: 'thin' }}>
        <svg
          width={totalWidth}
          height={200}
          viewBox={`0 0 ${totalWidth} 200`}
          className="block"
        >
          <AnimatePresence>
            {inputChars.map((char, i) => {
              const x = 20 + i * STEP_W;
              const isProcessing = processingIndex === i;
              const isHovered = hoveredCharIndex === i;
              const prediction = predictions[i];

              return (
                <g key={i}>
                  {/* 输入字卡片 */}
                  <motion.g
                    initial={{ opacity: 0, y: -15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <rect
                      x={x + (CELL_W - CARD_SIZE) / 2}
                      y={8}
                      width={CARD_SIZE}
                      height={CARD_SIZE}
                      rx={4}
                      fill="var(--color-bg-primary)"
                      stroke="var(--color-input-flow)"
                      strokeWidth={1.5}
                      opacity={0.9}
                    />
                    <text
                      x={x + CELL_W / 2}
                      y={32}
                      textAnchor="middle"
                      fill="var(--color-text-primary)"
                      fontSize={16}
                      fontFamily="'Noto Sans SC', sans-serif"
                    >
                      {char}
                    </text>
                  </motion.g>

                  {/* 输入箭头 */}
                  <motion.line
                    x1={x + CELL_W / 2}
                    y1={46}
                    x2={x + CELL_W / 2}
                    y2={70}
                    stroke={
                      isProcessing && (processingPhase === 'input-flow' || processingPhase === 'fly-in')
                        ? 'var(--color-input-flow)'
                        : 'var(--color-border-muted)'
                    }
                    strokeWidth={isProcessing && processingPhase === 'input-flow' ? 2.5 : 1.5}
                    markerEnd="url(#arrowDown)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  />

                  {/* RNN Cell 矩形 */}
                  <motion.rect
                    x={x}
                    y={72}
                    width={CELL_W}
                    height={CELL_H}
                    rx={8}
                    fill="var(--color-bg-primary)"
                    stroke={
                      isProcessing && processingPhase === 'compute'
                        ? 'var(--color-cell-blue)'
                        : isHovered
                          ? 'var(--color-cell-blue)'
                          : 'var(--color-border-default)'
                    }
                    strokeWidth={isProcessing && processingPhase === 'compute' ? 2.5 : 1.5}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{
                      opacity: 1,
                      scale: isProcessing && processingPhase === 'compute' ? 1.06 : 1,
                      filter:
                        isProcessing && processingPhase === 'compute'
                          ? 'drop-shadow(0 0 6px rgba(59,130,246,0.5))'
                          : isHovered
                            ? 'drop-shadow(0 0 4px rgba(59,130,246,0.3))'
                            : 'none',
                    }}
                    transition={{ duration: 0.3 }}
                    style={{ transformOrigin: `${x + CELL_W / 2}px ${72 + CELL_H / 2}px` }}
                  />
                  <text
                    x={x + CELL_W / 2}
                    y={72 + CELL_H / 2 + 5}
                    textAnchor="middle"
                    fill="var(--color-text-secondary)"
                    fontSize={14}
                    fontFamily="sans-serif"
                  >
                    RNN
                  </text>

                  {/* 隐藏状态箭头（Cell 间） */}
                  {i < inputChars.length - 1 && (
                    <motion.g
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <line
                        x1={x + CELL_W + 2}
                        y1={72 + CELL_H / 2}
                        x2={x + CELL_W + ARROW_LEN - 6}
                        y2={72 + CELL_H / 2}
                        stroke={
                          processingIndex === i + 1 && processingPhase === 'input-flow'
                            ? 'var(--color-hidden-flow)'
                            : 'var(--color-hidden-flow)'
                        }
                        strokeWidth={
                          processingIndex === i + 1 && processingPhase === 'input-flow' ? 3 : 1.5
                        }
                        strokeOpacity={
                          processingIndex === i + 1 && processingPhase === 'input-flow' ? 1 : 0.5
                        }
                        markerEnd="url(#arrowRight)"
                      />
                      {/* 信息量指示条 */}
                      <rect
                        x={x + CELL_W + 4}
                        y={72 + CELL_H / 2 - 10}
                        width={Math.min((i + 1) * 5, ARROW_LEN - 12)}
                        height={3}
                        rx={1.5}
                        fill="var(--color-hidden-flow)"
                        opacity={0.6}
                      />
                    </motion.g>
                  )}

                  {/* 输出箭头 */}
                  <motion.line
                    x1={x + CELL_W / 2}
                    y1={72 + CELL_H + 2}
                    x2={x + CELL_W / 2}
                    y2={148}
                    stroke={
                      isProcessing && processingPhase === 'output'
                        ? 'var(--color-output-flow)'
                        : 'var(--color-border-muted)'
                    }
                    strokeWidth={isProcessing && processingPhase === 'output' ? 2.5 : 1.5}
                    markerEnd="url(#arrowDownPurple)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.15 }}
                  />

                  {/* 输出预测字 */}
                  <motion.g
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <rect
                      x={x + (CELL_W - CARD_SIZE) / 2}
                      y={152}
                      width={CARD_SIZE}
                      height={CARD_SIZE}
                      rx={4}
                      fill="var(--color-bg-primary)"
                      stroke="var(--color-output-flow)"
                      strokeWidth={1.5}
                      opacity={0.9}
                    />
                    <text
                      x={x + CELL_W / 2}
                      y={176}
                      textAnchor="middle"
                      fill="var(--color-text-primary)"
                      fontSize={16}
                      fontFamily="'Noto Sans SC', sans-serif"
                    >
                      {isProcessing && processingPhase !== 'output' && processingPhase !== 'done'
                        ? '?'
                        : prediction?.predictedChar ?? '?'}
                    </text>
                  </motion.g>
                </g>
              );
            })}
          </AnimatePresence>

          {/* SVG markers */}
          <defs>
            <marker id="arrowDown" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--color-border-muted)" strokeWidth="1.5" />
            </marker>
            <marker id="arrowRight" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--color-hidden-flow)" strokeWidth="1.5" />
            </marker>
            <marker id="arrowDownPurple" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
              <path d="M 1 1 L 7 4 L 1 7" fill="none" stroke="var(--color-output-flow)" strokeWidth="1.5" />
            </marker>
          </defs>
        </svg>
      </div>
    </div>
  );
}
