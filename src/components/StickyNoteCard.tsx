import { CATEGORY_LABELS, ENERGY_TAG_LABELS, TIME_TAG_LABELS } from '../constants'
import type { SOPNote } from '../types'

interface StickyNoteCardProps {
  note: SOPNote
  rotation?: number
  onClick?: () => void
  compact?: boolean
}

export function StickyNoteCard({
  note,
  rotation = 0,
  onClick,
  compact = false,
}: StickyNoteCardProps) {
  const Wrapper = onClick ? 'button' : 'div'

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`sticky-shadow group relative text-left transition-transform hover:scale-[1.02] ${
        onClick ? 'cursor-pointer' : ''
      }`}
      style={{
        backgroundColor: note.color,
        transform: `rotate(${rotation}deg)`,
        width: compact ? '140px' : '180px',
        minHeight: compact ? '140px' : '180px',
        padding: compact ? '12px' : '16px',
      }}
    >
      <div
        className="absolute -top-1 left-1/2 h-3 w-8 -translate-x-1/2 rounded-sm opacity-40"
        style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
      />
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wide text-amber-900/50">
        {CATEGORY_LABELS[note.category]}
      </p>
      <h3
        className={`font-bold leading-tight text-amber-950 ${
          compact ? 'text-sm' : 'text-base'
        }`}
      >
        {note.title}
      </h3>
      {!compact && (
        <>
          <div className="mt-2 flex flex-wrap gap-1">
            {note.timeTags.map((t) => (
              <span
                key={t}
                className="rounded-full bg-white/50 px-1.5 py-0.5 text-[10px] font-medium text-amber-900/70"
              >
                {TIME_TAG_LABELS[t]}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-amber-900/60">
            {note.steps.length} 个步骤 · {note.estimatedMinutes} 分钟
          </p>
        </>
      )}
    </Wrapper>
  )
}

export function StickyNotePreview({ note }: { note: SOPNote }) {
  return (
    <div
      className="sticky-shadow animate-flip-in w-full rounded-sm p-6"
      style={{ backgroundColor: note.color }}
    >
      <p className="text-xs font-bold text-amber-900/50">
        {CATEGORY_LABELS[note.category]}
      </p>
      <h2 className="mt-1 text-2xl font-extrabold text-amber-950">{note.title}</h2>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {note.timeTags.map((t) => (
          <span
            key={t}
            className="rounded-full bg-white/50 px-2 py-0.5 text-xs font-medium"
          >
            {TIME_TAG_LABELS[t]}
          </span>
        ))}
        {note.energyTags.map((e) => (
          <span
            key={e}
            className="rounded-full bg-white/50 px-2 py-0.5 text-xs font-medium"
          >
            {ENERGY_TAG_LABELS[e]}
          </span>
        ))}
      </div>

      <div className="mt-4">
        <p className="text-xs font-bold text-amber-900/60">SOP 步骤</p>
        <ol className="mt-2 space-y-1.5">
          {note.steps.map((step, i) => (
            <li key={i} className="flex gap-2 text-sm text-amber-950/80">
              <span className="font-bold text-amber-800">{i + 1}.</span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      {note.tools.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold text-amber-900/60">所需工具</p>
          <p className="mt-1 text-sm text-amber-950/70">
            {note.tools.join(' · ')}
          </p>
        </div>
      )}
    </div>
  )
}
