import { useState } from 'react'
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  ENERGY_TAG_LABELS,
  MAX_REDRAWS,
  TIME_TAG_LABELS,
} from '../constants'
import { useApp } from '../store/AppContext'
import type { Category, DrawFilters, EnergyTag, TimeTag } from '../types'
import { drawRandomNote, filterNotes } from '../utils/draw'
import { StickyNotePreview } from '../components/StickyNoteCard'

type DrawPhase = 'idle' | 'shaking' | 'revealed'

const TIME_TAGS = Object.keys(TIME_TAG_LABELS) as TimeTag[]
const ENERGY_TAGS = Object.keys(ENERGY_TAG_LABELS) as EnergyTag[]
const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[]

export function DrawPage() {
  const { notes, startSession } = useApp()
  const [filters, setFilters] = useState<DrawFilters>({
    timeTag: '30min',
    energyTag: 'medium',
    categories: [],
  })
  const [phase, setPhase] = useState<DrawPhase>('idle')
  const [result, setResult] = useState<ReturnType<typeof drawRandomNote>>(null)
  const [redrawCount, setRedrawCount] = useState(0)

  const eligibleCount = filterNotes(notes, filters).length

  const toggleCategory = (category: Category) => {
    setFilters((f) => ({
      ...f,
      categories: f.categories.includes(category)
        ? f.categories.filter((c) => c !== category)
        : [...f.categories, category],
    }))
  }

  const handleDraw = () => {
    setPhase('shaking')
    setTimeout(() => {
      const drawn = drawRandomNote(notes, filters)
      setResult(drawn)
      setPhase('revealed')
    }, 700)
  }

  const handleRedraw = () => {
    if (redrawCount >= MAX_REDRAWS) return
    setRedrawCount((c) => c + 1)
    setPhase('shaking')
    setTimeout(() => {
      const drawn = drawRandomNote(notes, filters)
      setResult(drawn)
      setPhase('revealed')
    }, 700)
  }

  const handleStart = () => {
    if (!result) return
    startSession(result, redrawCount)
    setPhase('idle')
    setResult(null)
    setRedrawCount(0)
  }

  const handleReset = () => {
    setPhase('idle')
    setResult(null)
    setRedrawCount(0)
  }

  return (
    <div className="space-y-6">
      {phase === 'idle' && (
        <>
          <section className="rounded-2xl bg-white/60 p-5 sticky-shadow">
            <h2 className="text-sm font-bold text-amber-950">当前状态</h2>
            <p className="mt-1 text-xs text-warm-gray">
              告诉我你现在有多少时间、精力如何，以及想抽哪类便签
            </p>

            <div className="mt-4">
              <p className="text-xs font-semibold text-amber-900/70">便签类型</p>
              <p className="mt-0.5 text-[10px] text-warm-gray">可多选，不选则包含全部类型</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => {
                  const selected = filters.categories.includes(c)
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCategory(c)}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                        selected
                          ? 'ring-2 ring-amber-700 ring-offset-1'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: CATEGORY_COLORS[c] }}
                    >
                      {CATEGORY_LABELS[c]}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-amber-900/70">空闲时间</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {TIME_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        timeTag: f.timeTag === t ? null : t,
                      }))
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                      filters.timeTag === t
                        ? 'bg-amber-700 text-white'
                        : 'bg-amber-900/8 text-amber-900/60 hover:bg-amber-900/12'
                    }`}
                  >
                    {TIME_TAG_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold text-amber-900/70">精力状态</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {ENERGY_TAGS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        energyTag: f.energyTag === e ? null : e,
                      }))
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                      filters.energyTag === e
                        ? 'bg-amber-700 text-white'
                        : 'bg-amber-900/8 text-amber-900/60 hover:bg-amber-900/12'
                    }`}
                  >
                    {ENERGY_TAG_LABELS[e]}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 text-xs text-warm-gray">
              符合条件的便签：
              <span className="font-bold text-amber-800">{eligibleCount}</span> 张
            </p>
          </section>

          <div className="flex flex-col items-center py-6">
            <div className="animate-float relative">
              <div className="sticky-shadow flex h-36 w-36 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200">
                <span className="text-5xl">🎁</span>
              </div>
            </div>
            <p className="mt-4 text-center text-sm text-warm-gray">
              闭上眼睛，让命运帮你决定
            </p>
            <button
              type="button"
              onClick={handleDraw}
              disabled={eligibleCount === 0}
              className="mt-5 rounded-2xl bg-amber-700 px-10 py-3.5 text-base font-bold text-white shadow-lg shadow-amber-700/25 transition-all hover:bg-amber-800 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40"
            >
              🎲 摇一摇抽签
            </button>
            {eligibleCount === 0 && (
              <p className="mt-3 text-xs text-red-600">
                没有匹配的便签，请调整筛选或去便签库添加
              </p>
            )}
          </div>
        </>
      )}

      {phase === 'shaking' && (
        <div className="flex flex-col items-center py-16">
          <div className="animate-shake text-7xl">🎁</div>
          <p className="mt-6 text-lg font-semibold text-amber-900">抽签中...</p>
        </div>
      )}

      {phase === 'revealed' && result && (
        <div className="space-y-5">
          <div className="text-center">
            <p className="text-sm font-semibold text-amber-700">✨ 就是它了！</p>
          </div>

          <StickyNotePreview note={result} />

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleStart}
              className="w-full rounded-xl bg-amber-700 py-3 text-sm font-bold text-white hover:bg-amber-800"
            >
              立刻执行 →
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleRedraw}
                disabled={redrawCount >= MAX_REDRAWS}
                className="flex-1 rounded-xl border border-amber-900/15 py-2.5 text-sm font-semibold text-warm-gray hover:bg-amber-900/5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                换一个
                {redrawCount < MAX_REDRAWS
                  ? `（剩 ${MAX_REDRAWS - redrawCount} 次）`
                  : '（已用完）'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 rounded-xl border border-amber-900/15 py-2.5 text-sm font-semibold text-warm-gray hover:bg-amber-900/5"
              >
                放弃
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'revealed' && !result && (
        <div className="py-12 text-center">
          <p className="text-warm-gray">没有抽到便签，请调整筛选条件</p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 text-sm font-semibold text-amber-700 underline"
          >
            返回
          </button>
        </div>
      )}
    </div>
  )
}
