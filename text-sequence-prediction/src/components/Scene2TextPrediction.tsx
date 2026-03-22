import { useState, useCallback, useRef } from 'react';
import { InputArea } from './InputArea';
import { RNNProcessView } from './RNNProcessView';
import { PredictionPanel } from './PredictionPanel';
import { ExplanationText } from './ExplanationText';
import { ControlBar } from './ControlBar';
import { usePredictionModel } from '../hooks/usePredictionModel';
import { useProcessAnimation } from '../hooks/useProcessAnimation';
import { useAutoDemo } from '../hooks/useAutoDemo';
import type { PredictionResult, CharProbability } from '../hooks/usePredictionModel';
import type { DemoSequence } from '../data/demoSequences';
import type { DemoMode } from '../hooks/useAutoDemo';

export function Scene2TextPrediction() {
  const [inputChars, setInputChars] = useState<string[]>([]);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [currentDistribution, setCurrentDistribution] = useState<CharProbability[]>([]);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [hoveredCharIndex, setHoveredCharIndex] = useState<number | null>(null);
  const [highlightCandidate, setHighlightCandidate] = useState<string | null>(null);

  const inputCharsRef = useRef<string[]>([]);
  const predictionsRef = useRef<PredictionResult[]>([]);

  const { predict, getCandidates, getDistributionForChars } = usePredictionModel();
  const { processingIndex, processingPhase, isAnimating, enqueueAnimation } = useProcessAnimation();

  const addChar = useCallback(
    async (char: string) => {
      const newChars = [...inputCharsRef.current, char];
      inputCharsRef.current = newChars;
      setInputChars(newChars);

      await enqueueAnimation(newChars.length - 1);

      const result = predict(newChars);
      if (result) {
        const newPredictions = [...predictionsRef.current, result];
        predictionsRef.current = newPredictions;
        setPredictions(newPredictions);
        setCurrentDistribution(result.distribution);
      }
      setCandidates(getCandidates(newChars));
    },
    [predict, getCandidates, enqueueAnimation],
  );

  const clearAll = useCallback(() => {
    inputCharsRef.current = [];
    predictionsRef.current = [];
    setInputChars([]);
    setPredictions([]);
    setCurrentDistribution([]);
    setCandidates(getCandidates([]));
    setHoveredCharIndex(null);
    setHighlightCandidate(null);
  }, [getCandidates]);

  const deleteChar = useCallback(() => {
    if (inputCharsRef.current.length === 0) return;
    const newChars = inputCharsRef.current.slice(0, -1);
    inputCharsRef.current = newChars;
    const newPredictions = predictionsRef.current.slice(0, -1);
    predictionsRef.current = newPredictions;

    setInputChars(newChars);
    setPredictions(newPredictions);

    if (newChars.length > 0) {
      const dist = getDistributionForChars(newChars);
      setCurrentDistribution(dist);
    } else {
      setCurrentDistribution([]);
    }
    setCandidates(getCandidates(newChars));
  }, [getCandidates, getDistributionForChars]);

  const { mode, isPlaying, showSummary, playSequence, playAutoDemo, cancel, dismissSummary } =
    useAutoDemo(addChar, clearAll);

  const handlePlaySequence = useCallback(
    (seq: DemoSequence, demoMode: DemoMode) => {
      clearAll();
      setTimeout(() => playSequence(seq, demoMode), 300);
    },
    [clearAll, playSequence],
  );

  const handlePlayAutoDemo = useCallback(
    (sequences: DemoSequence[]) => {
      clearAll();
      setTimeout(() => playAutoDemo(sequences), 300);
    },
    [clearAll, playAutoDemo],
  );

  // 初始化候选字
  if (candidates.length === 0 && inputChars.length === 0) {
    const initial = getCandidates([]);
    if (initial.length > 0 && candidates.length === 0) {
      setCandidates(initial);
    }
  }

  const topProb = currentDistribution.length > 0 ? currentDistribution[0].probability : 0;

  return (
    <div className="flex flex-col min-h-screen" style={{ backgroundColor: 'var(--color-bg-primary)' }}>
      {/* 顶部导航栏 */}
      <header
        className="px-6 py-3 flex items-center justify-between shrink-0"
        style={{
          borderBottom: '1px solid var(--color-border-default)',
          backgroundColor: 'var(--color-bg-secondary)',
        }}
      >
        <h1 className="text-lg font-medium" style={{ color: 'var(--color-text-primary)', margin: 0 }}>
          RNN 文本序列预测应用
        </h1>
        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
          场景 2 · 交互式演示
        </span>
      </header>

      {/* 主内容区：左右分栏 */}
      <main className="flex-1 flex min-h-0">
        {/* 左侧 ~1/3：输入区 + 说明 + 控制栏 */}
        <div
          className="w-1/3 shrink-0 flex flex-col gap-4 p-4 overflow-y-auto"
          style={{ borderRight: '1px solid var(--color-border-default)' }}
        >
          <InputArea
            inputChars={inputChars}
            candidates={candidates}
            processingIndex={processingIndex}
            processingPhase={processingPhase}
            isAnimating={isAnimating || isPlaying}
            onAddChar={addChar}
            onDeleteChar={deleteChar}
            onHoverChar={setHoveredCharIndex}
            highlightCandidate={highlightCandidate}
          />

          <ExplanationText
            inputCount={inputChars.length}
            topProbability={topProb}
            distribution={currentDistribution}
            mode={mode}
            showSummary={showSummary}
          />
          {showSummary && (
            <button
              onClick={dismissSummary}
              className="text-sm cursor-pointer self-center px-4 py-1.5 rounded"
              style={{
                color: 'var(--color-text-secondary)',
                border: '1px solid var(--color-border-default)',
                backgroundColor: 'var(--color-bg-tertiary)',
              }}
            >
              关闭总结
            </button>
          )}

          <div className="mt-auto">
            <ControlBar
              onClear={clearAll}
              onPlaySequence={handlePlaySequence}
              onPlayAutoDemo={handlePlayAutoDemo}
              onCancel={cancel}
              isPlaying={isPlaying}
            />
          </div>
        </div>

        {/* 右侧 ~2/3：RNN 可视化 + 概率分布 */}
        <div className="flex-1 flex flex-col gap-4 p-4 overflow-y-auto min-w-0">
          <RNNProcessView
            inputChars={inputChars}
            predictions={predictions}
            processingIndex={processingIndex}
            processingPhase={processingPhase}
            hoveredCharIndex={hoveredCharIndex}
          />

          <PredictionPanel
            distribution={currentDistribution}
            inputChars={inputChars}
            highlightChar={highlightCandidate}
            onHoverChar={setHighlightCandidate}
          />
        </div>
      </main>
    </div>
  );
}
