import type { ExecutionRecord, SOPNote } from '../types'
import { migrateHistory, migrateNote, type AppData } from './storage'

export const BACKUP_VERSION = 1

export interface BackupFile {
  version: number
  app: 'stickyflow'
  exportedAt: number
  notes: SOPNote[]
  history: ExecutionRecord[]
}

export interface MergeResult {
  data: AppData
  notesAdded: number
  notesSkipped: number
  historyAdded: number
  historySkipped: number
}

export function createBackupFile(data: AppData): BackupFile {
  return {
    version: BACKUP_VERSION,
    app: 'stickyflow',
    exportedAt: Date.now(),
    notes: data.notes,
    history: data.history,
  }
}

export function serializeBackup(data: AppData): string {
  return JSON.stringify(createBackupFile(data), null, 2)
}

export function downloadBackup(data: AppData): void {
  const json = serializeBackup(data)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const date = new Date().toISOString().slice(0, 10)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `stickyflow-backup-${date}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}

function isSOPNote(value: unknown): value is SOPNote {
  if (!value || typeof value !== 'object') return false
  const note = value as SOPNote
  return (
    typeof note.id === 'string' &&
    typeof note.title === 'string' &&
    typeof note.category === 'string' &&
    Array.isArray(note.steps) &&
    note.steps.every((step) => typeof step === 'string')
  )
}

function isExecutionRecord(value: unknown): value is ExecutionRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as ExecutionRecord
  return (
    typeof record.id === 'string' &&
    typeof record.noteId === 'string' &&
    typeof record.noteTitle === 'string' &&
    (record.status === 'completed' || record.status === 'abandoned')
  )
}

export function parseBackupFile(raw: string): AppData {
  const parsed = JSON.parse(raw) as Partial<BackupFile> & Partial<AppData>

  const notesSource = Array.isArray(parsed.notes) ? parsed.notes : []
  const historySource = Array.isArray(parsed.history) ? parsed.history : []

  const notes = notesSource.filter(isSOPNote).map(migrateNote)
  const history = historySource.filter(isExecutionRecord).map(migrateHistory)

  if (notes.length === 0 && history.length === 0) {
    throw new Error('备份文件中没有可导入的数据')
  }

  return { notes, history }
}

export function mergeAppData(current: AppData, incoming: AppData): MergeResult {
  const existingNoteIds = new Set(current.notes.map((note) => note.id))
  const existingHistoryIds = new Set(current.history.map((record) => record.id))

  const notesToAdd: SOPNote[] = []
  let notesSkipped = 0
  for (const note of incoming.notes) {
    if (existingNoteIds.has(note.id)) {
      notesSkipped++
      continue
    }
    existingNoteIds.add(note.id)
    notesToAdd.push(note)
  }

  const historyToAdd: ExecutionRecord[] = []
  let historySkipped = 0
  for (const record of incoming.history) {
    if (existingHistoryIds.has(record.id)) {
      historySkipped++
      continue
    }
    existingHistoryIds.add(record.id)
    historyToAdd.push(record)
  }

  return {
    data: {
      notes: [...current.notes, ...notesToAdd],
      history: [...historyToAdd, ...current.history],
    },
    notesAdded: notesToAdd.length,
    notesSkipped,
    historyAdded: historyToAdd.length,
    historySkipped,
  }
}
