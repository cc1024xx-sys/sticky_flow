import { useState } from 'react'
import { StickyNoteCard } from '../components/StickyNoteCard'
import { StickyNoteForm } from '../components/StickyNoteForm'
import { useApp } from '../store/AppContext'
import type { SOPNote } from '../types'

const ROTATIONS = [-3, 2, -1.5, 3, -2, 1, -2.5, 1.5]

export function PoolPage() {
  const { notes, addNote, updateNote, deleteNote } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<SOPNote | null>(null)
  const [selected, setSelected] = useState<SOPNote | null>(null)

  const handleSubmit = (data: Omit<SOPNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editing) {
      updateNote(editing.id, data)
      setEditing(null)
    } else {
      addNote(data)
    }
    setShowForm(false)
  }

  const openEdit = (note: SOPNote) => {
    setSelected(null)
    setEditing(note)
    setShowForm(true)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-amber-950">流程便签库</h2>
          <p className="text-xs text-warm-gray">你的生活 SOP 模块库 · 共 {notes.length} 张</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null)
            setShowForm(true)
          }}
          className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-bold text-white hover:bg-amber-800"
        >
          + 新建便签
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl bg-white p-5 sticky-shadow">
          <h3 className="mb-4 text-base font-bold text-amber-950">
            {editing ? '编辑便签' : '贴上新便签'}
          </h3>
          <StickyNoteForm
            initial={editing ?? undefined}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false)
              setEditing(null)
            }}
          />
        </div>
      )}

      <div className="cork-bg min-h-[400px] rounded-2xl p-6 sticky-shadow">
        <div className="flex flex-wrap items-start justify-center gap-4">
          {notes.map((note, i) => (
            <StickyNoteCard
              key={note.id}
              note={note}
              rotation={ROTATIONS[i % ROTATIONS.length]}
              onClick={() => setSelected(note)}
            />
          ))}
          {notes.length === 0 && (
            <p className="py-20 text-center text-sm text-white/70">
              便签库空空如也，贴上第一张吧
            </p>
          )}
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-cream p-5 sticky-shadow"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-extrabold text-amber-950">{selected.title}</h3>

            <ol className="mt-4 space-y-2">
              {selected.steps.map((step, i) => (
                <li key={i} className="flex gap-2 text-sm">
                  <span className="font-bold text-amber-700">{i + 1}.</span>
                  {step}
                </li>
              ))}
            </ol>

            {selected.tools.length > 0 && (
              <p className="mt-3 text-xs text-warm-gray">
                工具：{selected.tools.join('、')}
              </p>
            )}

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => openEdit(selected)}
                className="flex-1 rounded-xl bg-amber-700 py-2.5 text-sm font-bold text-white"
              >
                编辑
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm('确定撕掉这张便签？')) {
                    deleteNote(selected.id)
                    setSelected(null)
                  }
                }}
                className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600"
              >
                撕掉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
