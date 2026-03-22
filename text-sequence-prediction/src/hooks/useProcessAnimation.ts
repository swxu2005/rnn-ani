import { useState, useCallback, useRef } from 'react';

export type ProcessingPhase = 'fly-in' | 'input-flow' | 'compute' | 'output' | 'done' | null;

interface AnimationState {
  processingIndex: number | null;
  processingPhase: ProcessingPhase;
  isAnimating: boolean;
}

const PHASE_DURATIONS: Record<string, number> = {
  'fly-in': 300,
  'input-flow': 300,
  'compute': 300,
  'output': 300,
  'done': 300,
};

const PHASE_ORDER: ProcessingPhase[] = ['fly-in', 'input-flow', 'compute', 'output', 'done'];

export function useProcessAnimation() {
  const [state, setState] = useState<AnimationState>({
    processingIndex: null,
    processingPhase: null,
    isAnimating: false,
  });

  const queueRef = useRef<Array<{ index: number; onComplete: () => void }>>([]);
  const runningRef = useRef(false);

  const processQueue = useCallback(async () => {
    if (runningRef.current) return;
    runningRef.current = true;

    while (queueRef.current.length > 0) {
      const task = queueRef.current.shift()!;
      setState({ processingIndex: task.index, processingPhase: 'fly-in', isAnimating: true });

      for (const phase of PHASE_ORDER) {
        setState((prev) => ({ ...prev, processingPhase: phase }));
        await new Promise((r) => setTimeout(r, PHASE_DURATIONS[phase as string] ?? 300));
      }

      setState({ processingIndex: null, processingPhase: null, isAnimating: false });
      task.onComplete();
    }

    runningRef.current = false;
  }, []);

  const enqueueAnimation = useCallback(
    (index: number): Promise<void> => {
      return new Promise((resolve) => {
        queueRef.current.push({ index, onComplete: resolve });
        processQueue();
      });
    },
    [processQueue],
  );

  return {
    processingIndex: state.processingIndex,
    processingPhase: state.processingPhase,
    isAnimating: state.isAnimating,
    enqueueAnimation,
  };
}
