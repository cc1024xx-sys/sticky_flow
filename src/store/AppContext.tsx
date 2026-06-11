import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  ActiveSession,
  DrawFilters,
  ExecutionRecord,
  SOPNote,
  View,
} from '../types'
import { downloadBackup, mergeAppData, parseBackupFile } from '../utils/backup'
import { loadData, saveData } from '../utils/storage'

interface AppContextValue {
  notes: SOPNote[]
  history: ExecutionRecord[]
  view: View
  activeSession: ActiveSession | null
  drawnNote: SOPNote | null
  setView: (view: View) => void
  addNote: (note: Omit<SOPNote, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateNote: (id: string, note: Partial<SOPNote>) => void
  deleteNote: (id: string) => void
  setDrawnNote: (note: SOPNote | null) => void
  startSession: (note: SOPNote, redrawCount?: number) => void
  completeStep: () => void
  finishSession: () => void
  abandonSession: (reason: string) => void
  recordExecution: (record: Omit<ExecutionRecord, 'id'>) => void
  clearHistory: () => void
  exportBackup: () => void
  importBackup: (raw: string) => {
    notesAdded: number
    notesSkipped: number
    historyAdded: number
    historySkipped: number
  }
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<SOPNote[]>([])
  const [history, setHistory] = useState<ExecutionRecord[]>([])
  const [view, setView] = useState<View>('draw')
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null)
  const [drawnNote, setDrawnNote] = useState<SOPNote | null>(null)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const data = loadData()
    setNotes(data.notes)
    setHistory(data.history)
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    saveData({ notes, history })
  }, [notes, history, hydrated])

  const addNote = useCallback(
    (note: Omit<SOPNote, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = Date.now()
      const newNote: SOPNote = {
        ...note,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      }
      setNotes((prev) => [...prev, newNote])
    },
    [],
  )

  const updateNote = useCallback((id: string, updates: Partial<SOPNote>) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n,
      ),
    )
  }, [])

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const startSession = useCallback((note: SOPNote, redrawCount = 0) => {
    setActiveSession({
      noteId: note.id,
      startedAt: Date.now(),
      currentStepIndex: 0,
      completedSteps: note.steps.map(() => false),
      redrawCount,
    })
    setDrawnNote(note)
    setView('focus')
  }, [])

  const completeStep = useCallback(() => {
    setActiveSession((prev) => {
      if (!prev) return prev
      const next = [...prev.completedSteps]
      next[prev.currentStepIndex] = true
      const nextIndex = prev.currentStepIndex + 1
      return { ...prev, completedSteps: next, currentStepIndex: nextIndex }
    })
  }, [])

  const recordExecution = useCallback(
    (record: Omit<ExecutionRecord, 'id'>) => {
      const full: ExecutionRecord = { ...record, id: crypto.randomUUID() }
      setHistory((prev) => [full, ...prev])
    },
    [],
  )

  const clearHistory = useCallback(() => {
    setHistory([])
  }, [])

  const exportBackup = useCallback(() => {
    downloadBackup({ notes, history })
  }, [notes, history])

  const importBackup = useCallback(
    (raw: string) => {
      const incoming = parseBackupFile(raw)
      const result = mergeAppData({ notes, history }, incoming)
      setNotes(result.data.notes)
      setHistory(result.data.history)
      return {
        notesAdded: result.notesAdded,
        notesSkipped: result.notesSkipped,
        historyAdded: result.historyAdded,
        historySkipped: result.historySkipped,
      }
    },
    [notes, history],
  )

  const finishSession = useCallback(() => {
    if (!activeSession || !drawnNote) return
    recordExecution({
      noteId: drawnNote.id,
      noteTitle: drawnNote.title,
      category: drawnNote.category,
      startedAt: activeSession.startedAt,
      completedAt: Date.now(),
      status: 'completed',
      completedSteps: drawnNote.steps.length,
      totalSteps: drawnNote.steps.length,
    })
    setActiveSession(null)
    setDrawnNote(null)
    setView('draw')
  }, [activeSession, drawnNote, recordExecution])

  const abandonSession = useCallback(
    (reason: string) => {
      if (!activeSession || !drawnNote) return
      const completedCount = activeSession.completedSteps.filter(Boolean).length
      recordExecution({
        noteId: drawnNote.id,
        noteTitle: drawnNote.title,
        category: drawnNote.category,
        startedAt: activeSession.startedAt,
        completedAt: Date.now(),
        status: 'abandoned',
        abandonReason: reason,
        completedSteps: completedCount,
        totalSteps: drawnNote.steps.length,
      })
      setActiveSession(null)
      setDrawnNote(null)
      setView('draw')
    },
    [activeSession, drawnNote, recordExecution],
  )

  const value = useMemo(
    () => ({
      notes,
      history,
      view,
      activeSession,
      drawnNote,
      setView,
      addNote,
      updateNote,
      deleteNote,
      setDrawnNote,
      startSession,
      completeStep,
      finishSession,
      abandonSession,
      recordExecution,
      clearHistory,
      exportBackup,
      importBackup,
    }),
    [
      notes,
      history,
      view,
      activeSession,
      drawnNote,
      addNote,
      updateNote,
      deleteNote,
      startSession,
      completeStep,
      finishSession,
      abandonSession,
      recordExecution,
      clearHistory,
      exportBackup,
      importBackup,
    ],
  )

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center text-warm-gray">
        加载中...
      </div>
    )
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export type { DrawFilters }
