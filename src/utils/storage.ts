import { CATEGORY_COLORS, SAMPLE_NOTES, STORAGE_KEY } from '../constants'
import type { Category, ExecutionRecord, SOPNote } from '../types'

export interface AppData {
  notes: SOPNote[]
  history: ExecutionRecord[]
}

const VALID_CATEGORIES = new Set<string>([
  'japanese',
  'skill',
  'relax',
  'aesthetic',
  'life',
  'fitness',
  'job',
])

function normalizeCategory(category: string): Category {
  if (VALID_CATEGORIES.has(category)) return category as Category
  return 'skill'
}

export function migrateNote(note: SOPNote): SOPNote {
  const category = normalizeCategory(note.category)
  return {
    ...note,
    category,
    color: CATEGORY_COLORS[category],
  }
}

export function migrateHistory(record: ExecutionRecord): ExecutionRecord {
  const category = normalizeCategory(record.category)
  return { ...record, category }
}

function createId(): string {
  return crypto.randomUUID()
}

function createSampleNotes(): SOPNote[] {
  const now = Date.now()
  return SAMPLE_NOTES.map((note) => ({
    ...note,
    id: createId(),
    createdAt: now,
    updatedAt: now,
  }))
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { notes: createSampleNotes(), history: [] }
    }
    const parsed = JSON.parse(raw) as AppData
    if (!parsed.notes?.length) {
      return { notes: createSampleNotes(), history: parsed.history ?? [] }
    }
    return {
      notes: parsed.notes.map(migrateNote),
      history: (parsed.history ?? []).map(migrateHistory),
    }
  } catch {
    return { notes: createSampleNotes(), history: [] }
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
