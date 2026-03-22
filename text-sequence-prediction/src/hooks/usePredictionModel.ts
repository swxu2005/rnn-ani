import { useCallback } from 'react';
import { PATTERN_TABLE, COMMON_CHARS_FREQ, INITIAL_CANDIDATES } from '../data/patternTable';

export interface CharProbability {
  char: string;
  probability: number;
}

export interface PredictionResult {
  inputChar: string;
  predictedChar: string;
  distribution: CharProbability[];
  context: string;
}

function getDistribution(inputChars: string[]): CharProbability[] {
  if (inputChars.length === 0) {
    return INITIAL_CANDIDATES.map((c) => ({ char: c, probability: 1 / INITIAL_CANDIDATES.length }));
  }

  // 从长到短尝试 4-gram → 1-gram
  for (let n = Math.min(4, inputChars.length); n >= 1; n--) {
    const context = inputChars.slice(-n).join('');
    const dist = PATTERN_TABLE[context];
    if (dist) {
      const entries = Object.entries(dist).map(([char, prob]) => ({ char, probability: prob }));
      const sumExplicit = entries.reduce((s, e) => s + e.probability, 0);

      // 将剩余概率分配给常用汉字（排除已有的）
      const remaining = Math.max(0, 1 - sumExplicit);
      const explicitChars = new Set(entries.map((e) => e.char));
      const fallbackChars = COMMON_CHARS_FREQ.filter(([c]) => !explicitChars.has(c)).slice(0, 20);
      const fallbackSum = fallbackChars.reduce((s, [, f]) => s + f, 0);

      if (remaining > 0 && fallbackSum > 0) {
        for (const [c, f] of fallbackChars) {
          entries.push({ char: c, probability: (f / fallbackSum) * remaining });
        }
      }

      entries.sort((a, b) => b.probability - a.probability);
      return entries.slice(0, 8);
    }
  }

  // 未匹配到任何模式，使用常用汉字频率表
  const total = COMMON_CHARS_FREQ.reduce((s, [, f]) => s + f, 0);
  return COMMON_CHARS_FREQ.slice(0, 8).map(([char, freq]) => ({
    char,
    probability: freq / total,
  }));
}

export function usePredictionModel() {
  const predict = useCallback((inputChars: string[]): PredictionResult | null => {
    if (inputChars.length === 0) return null;

    const distribution = getDistribution(inputChars);
    const context = inputChars.slice(-Math.min(4, inputChars.length)).join('');

    return {
      inputChar: inputChars[inputChars.length - 1],
      predictedChar: distribution[0]?.char ?? '？',
      distribution,
      context,
    };
  }, []);

  const getCandidates = useCallback((inputChars: string[]): string[] => {
    const dist = getDistribution(inputChars);
    return dist.slice(0, 8).map((d) => d.char);
  }, []);

  const getDistributionForChars = useCallback((inputChars: string[]): CharProbability[] => {
    return getDistribution(inputChars);
  }, []);

  return { predict, getCandidates, getDistributionForChars };
}
