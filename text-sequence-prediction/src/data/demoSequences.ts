/**
 * 预设演示序列
 */
export interface DemoSequence {
  label: string;
  segments: string[][];
}

export const DEMO_SEQUENCES: Record<string, DemoSequence> = {
  jingYeSi: {
    label: '静夜思',
    segments: [['床', '前', '明', '月', '光']],
  },
  dengGuanQueLou: {
    label: '登鹳雀楼',
    segments: [['更', '上', '一', '层', '楼']],
  },
  chengYu: {
    label: '成语接龙',
    segments: [
      ['画', '龙', '点', '睛'],
      ['守', '株', '待', '兔'],
    ],
  },
};

export const AUTO_DEMO_SEQUENCES: DemoSequence[] = [
  {
    label: '静夜思',
    segments: [['床', '前', '明', '月', '光']],
  },
  {
    label: '画龙点睛',
    segments: [['画', '龙', '点', '睛']],
  },
  {
    label: '人工智能',
    segments: [['人', '工', '智', '能']],
  },
];
