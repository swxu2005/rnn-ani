import { useState, useCallback, useRef } from 'react';
import type { DemoSequence } from '../data/demoSequences';

export type DemoMode = 'free' | 'example' | 'auto-demo';

interface AutoDemoState {
  mode: DemoMode;
  isPlaying: boolean;
  showSummary: boolean;
}

export function useAutoDemo(
  onAddChar: (char: string) => Promise<void>,
  onClear: () => void,
) {
  const [state, setState] = useState<AutoDemoState>({
    mode: 'free',
    isPlaying: false,
    showSummary: false,
  });

  const cancelRef = useRef(false);

  const cancel = useCallback(() => {
    cancelRef.current = true;
    setState({ mode: 'free', isPlaying: false, showSummary: false });
  }, []);

  const playSequence = useCallback(
    async (sequence: DemoSequence, mode: DemoMode) => {
      cancelRef.current = false;
      setState({ mode, isPlaying: true, showSummary: false });

      for (let segIdx = 0; segIdx < sequence.segments.length; segIdx++) {
        if (cancelRef.current) return;

        if (segIdx > 0) {
          // 段间停顿 + 清空
          await new Promise((r) => setTimeout(r, 1000));
          if (cancelRef.current) return;
          onClear();
          await new Promise((r) => setTimeout(r, 500));
        }

        const segment = sequence.segments[segIdx];
        for (const char of segment) {
          if (cancelRef.current) return;
          await onAddChar(char);
          if (cancelRef.current) return;
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      setState((prev) => ({ ...prev, isPlaying: false }));
    },
    [onAddChar, onClear],
  );

  const playAutoDemo = useCallback(
    async (sequences: DemoSequence[]) => {
      cancelRef.current = false;
      setState({ mode: 'auto-demo', isPlaying: true, showSummary: false });

      for (let i = 0; i < sequences.length; i++) {
        if (cancelRef.current) return;

        if (i > 0) {
          await new Promise((r) => setTimeout(r, 2000));
          if (cancelRef.current) return;
          onClear();
          await new Promise((r) => setTimeout(r, 500));
        }

        for (const segment of sequences[i].segments) {
          if (cancelRef.current) return;
          for (const char of segment) {
            if (cancelRef.current) return;
            await onAddChar(char);
            if (cancelRef.current) return;
            await new Promise((r) => setTimeout(r, 1200));
          }
        }
      }

      if (!cancelRef.current) {
        setState({ mode: 'auto-demo', isPlaying: false, showSummary: true });
      }
    },
    [onAddChar, onClear],
  );

  return {
    mode: state.mode,
    isPlaying: state.isPlaying,
    showSummary: state.showSummary,
    playSequence,
    playAutoDemo,
    cancel,
    dismissSummary: useCallback(() => setState({ mode: 'free', isPlaying: false, showSummary: false }), []),
  };
}
