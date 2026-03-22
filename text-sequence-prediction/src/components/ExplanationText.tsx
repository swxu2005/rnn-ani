import { motion, AnimatePresence } from 'framer-motion';
import type { CharProbability } from '../hooks/usePredictionModel';
import type { DemoMode } from '../hooks/useAutoDemo';

interface ExplanationTextProps {
  inputCount: number;
  topProbability: number;
  distribution: CharProbability[];
  mode: DemoMode;
  showSummary: boolean;
}

function getText(inputCount: number, topProb: number, _mode: DemoMode, showSummary: boolean): string {
  if (showSummary) {
    return '演示完成——这就是 RNN 在自然语言处理中的基本工作方式：逐字读取，逐步积累上下文，持续预测';
  }
  if (inputCount === 0) {
    return '请输入汉字或点击示例按钮，观察 RNN 如何逐字处理文本并预测下一个字';
  }
  if (topProb >= 0.8) {
    return '预测几乎锁定！这就是足够长的上下文带来的确定性——RNN 已经"记住"了前面所有字的信息';
  }
  if (inputCount === 1) {
    return '第一个字输入——RNN 开始工作，但目前上下文很少，预测概率分散在多个候选字上';
  }
  if (inputCount === 2) {
    return '第二个字到达，隐藏状态现在携带了两个字的信息，注意概率分布开始聚焦';
  }
  return '上下文越来越丰富，注意概率分布越来越集中——隐藏状态积累的"记忆"让预测更准确';
}

export function ExplanationText({ inputCount, topProbability, mode, showSummary }: ExplanationTextProps) {
  const text = getText(inputCount, topProbability, mode, showSummary);

  return (
    <div
      className="rounded-lg px-4 py-3"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border-default)',
      }}
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={text}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.3 }}
          style={{ color: 'var(--color-text-secondary)', fontSize: 14, lineHeight: 1.6, margin: 0 }}
        >
          {text}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
