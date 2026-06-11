export type Category =
  | 'japanese'
  | 'skill'
  | 'relax'
  | 'aesthetic'
  | 'life'
  | 'fitness'
  | 'job'

export type TimeTag = '15min' | '30min' | '1h' | '2h'

export type EnergyTag = 'high' | 'medium' | 'low'

export type View = 'draw' | 'pool' | 'progress' | 'focus'

export interface SOPNote {
  id: string
  title: string
  category: Category
  color: string
  timeTags: TimeTag[]
  energyTags: EnergyTag[]
  steps: string[]
  tools: string[]
  estimatedMinutes: number
  createdAt: number
  updatedAt: number
}

export interface ExecutionRecord {
  id: string
  noteId: string
  noteTitle: string
  category: Category
  startedAt: number
  completedAt?: number
  status: 'completed' | 'abandoned'
  abandonReason?: string
  completedSteps: number
  totalSteps: number
}

export interface DrawFilters {
  timeTag: TimeTag | null
  energyTag: EnergyTag | null
  categories: Category[]
}

export interface ActiveSession {
  noteId: string
  startedAt: number
  currentStepIndex: number
  completedSteps: boolean[]
  redrawCount: number
}
