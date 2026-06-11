import { useState } from 'react'
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  ENERGY_TAG_LABELS,
  TIME_TAG_LABELS,
} from '../constants'
import type { Category, EnergyTag, SOPNote, TimeTag } from '../types'

interface StickyNoteFormProps {
  initial?: SOPNote
  onSubmit: (data: Omit<SOPNote, 'id' | 'createdAt' | 'updatedAt'>) => void
  onCancel: () => void
}

const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]
const TIME_TAGS = Object.keys(TIME_TAG_LABELS) as TimeTag[]
const ENERGY_TAGS = Object.keys(ENERGY_TAG_LABELS) as EnergyTag[]

export function StickyNoteForm({ initial, onSubmit, onCancel }: StickyNoteFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? 'skill')
  const [timeTags, setTimeTags] = useState<TimeTag[]>(initial?.timeTags ?? ['30min'])
  const [energyTags, setEnergyTags] = useState<EnergyTag[]>(
    initial?.energyTags ?? ['medium'],
  )
  const [stepsText, setStepsText] = useState(initial?.steps.join('\n') ?? '')
  const [toolsText, setToolsText] = useState(initial?.tools.join('、') ?? '')
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    initial?.estimatedMinutes ?? 30,
  )

  const toggleTag = <T extends string>(list: T[], tag: T, setter: (v: T[]) => void) => {
    setter(list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag])
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const steps = stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    if (!title.trim() || steps.length === 0) return

    onSubmit({
      title: title.trim(),
      category,
      color: CATEGORY_COLORS[category],
      timeTags: timeTags.length ? timeTags : ['30min'],
      energyTags: energyTags.length ? energyTags : ['medium'],
      steps,
      tools: toolsText
        .split(/[,，、]/)
        .map((t) => t.trim())
        .filter(Boolean),
      estimatedMinutes,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-semibold text-amber-950">标题</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例：手冲咖啡精进指南"
          className="mt-1 w-full rounded-lg border border-amber-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
          required
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-amber-950">生活大类</label>
        <div className="mt-1 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                category === c
                  ? 'ring-2 ring-amber-600 ring-offset-1'
                  : 'opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: CATEGORY_COLORS[c] }}
            >
              {CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-amber-950">时间段</label>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {TIME_TAGS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleTag(timeTags, t, setTimeTags)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                timeTags.includes(t)
                  ? 'bg-amber-700 text-white'
                  : 'bg-amber-900/10 text-amber-900/70'
              }`}
            >
              {TIME_TAG_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-amber-950">精力状态</label>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {ENERGY_TAGS.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => toggleTag(energyTags, e, setEnergyTags)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                energyTags.includes(e)
                  ? 'bg-amber-700 text-white'
                  : 'bg-amber-900/10 text-amber-900/70'
              }`}
            >
              {ENERGY_TAG_LABELS[e]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm font-semibold text-amber-950">
          SOP 步骤（每行一步）
        </label>
        <textarea
          value={stepsText}
          onChange={(e) => setStepsText(e.target.value)}
          placeholder={'步骤一：...\n步骤二：...'}
          rows={5}
          className="mt-1 w-full rounded-lg border border-amber-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
          required
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-amber-950">
          所需工具（逗号分隔）
        </label>
        <input
          value={toolsText}
          onChange={(e) => setToolsText(e.target.value)}
          placeholder="手冲壶、磨豆机、电子秤"
          className="mt-1 w-full rounded-lg border border-amber-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
      </div>

      <div>
        <label className="text-sm font-semibold text-amber-950">
          预估时间（分钟）
        </label>
        <input
          type="number"
          min={5}
          max={180}
          value={estimatedMinutes}
          onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
          className="mt-1 w-24 rounded-lg border border-amber-900/15 bg-white px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-amber-800"
        >
          {initial ? '保存修改' : '贴上便签'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-amber-900/15 px-4 py-2.5 text-sm font-semibold text-warm-gray hover:bg-amber-900/5"
        >
          取消
        </button>
      </div>
    </form>
  )
}
