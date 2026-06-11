import { useState } from 'react'
import { Timer } from '../components/Timer'
import { useApp } from '../store/AppContext'

const ABANDON_REASONS = [
  '被打断了',
  '精力不够',
  '发现不适合现在做',
  '单纯不想做了',
]

export function FocusPage() {
  const {
    drawnNote,
    activeSession,
    completeStep,
    finishSession,
    abandonSession,
  } = useApp()
  const [showAbandon, setShowAbandon] = useState(false)
  const [customReason, setCustomReason] = useState('')

  if (!drawnNote || !activeSession) return null

  const { steps } = drawnNote
  const currentIndex = activeSession.currentStepIndex
  const allDone = currentIndex >= steps.length

  const handleAbandon = (reason: string) => {
    abandonSession(reason)
    setShowAbandon(false)
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col">
      <Timer
        totalMinutes={drawnNote.estimatedMinutes}
        startedAt={activeSession.startedAt}
      />

      <div className="mt-6 text-center">
        <p className="text-xs font-semibold text-warm-gray">正在执行</p>
        <h2 className="mt-1 text-xl font-extrabold text-amber-950">
          {drawnNote.title}
        </h2>
        <p className="mt-1 text-xs text-warm-gray">
          步骤 {Math.min(currentIndex + 1, steps.length)} / {steps.length}
        </p>
      </div>

      <div className="mt-8 flex-1">
        {!allDone ? (
          <div
            className="sticky-shadow rounded-2xl p-6 transition-all"
            style={{ backgroundColor: drawnNote.color }}
          >
            <p className="text-xs font-bold text-amber-900/50">当前步骤</p>
            <p className="mt-3 text-lg font-bold leading-relaxed text-amber-950">
              {steps[currentIndex]}
            </p>

            {drawnNote.tools.length > 0 && currentIndex === 0 && (
              <p className="mt-4 text-xs text-amber-900/60">
                所需工具：{drawnNote.tools.join('、')}
              </p>
            )}
          </div>
        ) : (
          <div className="sticky-shadow rounded-2xl bg-green-50 p-6 text-center">
            <span className="text-4xl">🎉</span>
            <p className="mt-3 text-lg font-bold text-green-800">全部完成！</p>
            <p className="mt-1 text-sm text-green-700">你又撕掉了一张便利贴</p>
          </div>
        )}

        {currentIndex > 0 && (
          <div className="mt-4 space-y-1">
            {steps.slice(0, currentIndex).map((step, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-lg bg-white/50 px-3 py-2 text-sm text-amber-900/50 line-through"
              >
                <span className="text-green-600">✓</span>
                {step}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 space-y-2 pb-4">
        {!allDone ? (
          <button
            type="button"
            onClick={completeStep}
            className="w-full rounded-2xl bg-amber-700 py-3.5 text-base font-bold text-white hover:bg-amber-800"
          >
            ✓ 完成这一步
          </button>
        ) : (
          <button
            type="button"
            onClick={finishSession}
            className="w-full rounded-2xl bg-green-600 py-3.5 text-base font-bold text-white hover:bg-green-700"
          >
            完成，回到抽签
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowAbandon(true)}
          className="w-full py-2 text-sm text-warm-gray/70 hover:text-warm-gray"
        >
          放弃执行
        </button>
      </div>

      {showAbandon && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-2xl bg-cream p-5 sticky-shadow">
            <h3 className="font-bold text-amber-950">为什么放弃？</h3>
            <p className="mt-1 text-xs text-warm-gray">没关系，记录一下就好</p>

            <div className="mt-4 space-y-2">
              {ABANDON_REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleAbandon(r)}
                  className="w-full rounded-xl border border-amber-900/10 px-4 py-2.5 text-left text-sm hover:bg-amber-900/5"
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="其他原因..."
                className="flex-1 rounded-lg border border-amber-900/15 px-3 py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => customReason.trim() && handleAbandon(customReason.trim())}
                disabled={!customReason.trim()}
                className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                确认
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAbandon(false)}
              className="mt-3 w-full py-2 text-sm text-warm-gray"
            >
              继续执行
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
