import type { Category, EnergyTag, SOPNote, TimeTag } from './types'

export const STORAGE_KEY = 'stickyflow-data'

export const CATEGORY_LABELS: Record<Category, string> = {
  japanese: '日语备考',
  skill: '技能提升',
  relax: '放松娱乐',
  aesthetic: '审美积累',
  life: '生活治愈',
  fitness: '运动锻炼',
  job: '找工作',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  japanese: '#FCA5A5',
  skill: '#FEF08A',
  relax: '#BBF7D0',
  aesthetic: '#E9D5FF',
  life: '#FECDD3',
  fitness: '#FDBA74',
  job: '#BAE6FD',
}

export const TIME_TAG_LABELS: Record<TimeTag, string> = {
  '15min': '碎片15min',
  '30min': '碎片30min',
  '1h': '专注1h',
  '2h': '沉浸2h',
}

export const ENERGY_TAG_LABELS: Record<EnergyTag, string> = {
  high: '精力充沛',
  medium: '精力中等',
  low: '极度疲惫',
}

export const TIME_TAG_MINUTES: Record<TimeTag, number> = {
  '15min': 15,
  '30min': 30,
  '1h': 60,
  '2h': 120,
}

export const MAX_REDRAWS = 1

export const SAMPLE_NOTES: Omit<SOPNote, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: '手冲咖啡精进指南',
    category: 'skill',
    color: CATEGORY_COLORS.skill,
    timeTags: ['30min'],
    energyTags: ['medium', 'high'],
    steps: [
      '称量 15g 咖啡豆，研磨至中细度',
      '热水 92°C，润湿滤纸并预热器具',
      '闷蒸 30 秒，注水到 120ml',
      '分两段注水至 240ml，总时长 2:30',
      '品尝并记录风味笔记',
    ],
    tools: ['手冲壶', '磨豆机', '电子秤', '滤杯'],
    estimatedMinutes: 30,
  },
  {
    title: '架子鼓基础肌肉记忆',
    category: 'skill',
    color: CATEGORY_COLORS.skill,
    timeTags: ['30min', '1h'],
    energyTags: ['high', 'medium'],
    steps: [
      '热身：单击节奏 5 分钟',
      '练习基本节奏型 8 小节 × 4 遍',
      '加入踩镲变化，慢速循环',
      '跟 metronome 提速到目标 BPM',
      '自由即兴 3 分钟收尾',
    ],
    tools: ['鼓棒', '哑鼓垫或真鼓', '节拍器'],
    estimatedMinutes: 30,
  },
  {
    title: '15 分钟正念呼吸',
    category: 'relax',
    color: CATEGORY_COLORS.relax,
    timeTags: ['15min'],
    energyTags: ['low', 'medium'],
    steps: [
      '找一个舒服的姿势坐下',
      '闭眼，关注呼吸 3 分钟',
      '吸气 4 拍，呼气 6 拍',
      '思绪飘走时温柔带回呼吸',
      '结束前感受身体放松感',
    ],
    tools: ['安静空间', '可选：白噪音'],
    estimatedMinutes: 15,
  },
  {
    title: '快速整理书桌',
    category: 'life',
    color: CATEGORY_COLORS.life,
    timeTags: ['15min'],
    energyTags: ['low', 'medium', 'high'],
    steps: [
      '清空桌面所有物品到一旁',
      '擦拭桌面',
      '只放回今天需要的 3 样东西',
      '其余分类：扔掉 / 收纳 / 待办',
      '拍一张整洁桌面留念',
    ],
    tools: ['湿巾', '收纳盒', '垃圾袋'],
    estimatedMinutes: 15,
  },
]
