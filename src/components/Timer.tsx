import { useEffect, useState } from 'react'

interface TimerProps {
  totalMinutes: number
  startedAt: number
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function Timer({ totalMinutes, startedAt }: TimerProps) {
  const totalSeconds = totalMinutes * 60
  const [elapsed, setElapsed] = useState(() =>
    Math.floor((Date.now() - startedAt) / 1000),
  )

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [startedAt])

  const remaining = Math.max(0, totalSeconds - elapsed)
  const progress = Math.min(1, elapsed / totalSeconds)
  const isOvertime = elapsed > totalSeconds

  return (
    <div className="text-center">
      <div className="relative mx-auto h-28 w-28">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="rgba(120,53,15,0.1)"
            strokeWidth="6"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke={isOvertime ? '#dc2626' : '#b45309'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${progress * 264} 264`}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-mono text-2xl font-bold ${
              isOvertime ? 'text-red-600' : 'text-amber-900'
            }`}
          >
            {formatTime(remaining)}
          </span>
          <span className="text-[10px] text-warm-gray">
            {isOvertime ? '已超时' : '剩余'}
          </span>
        </div>
      </div>
    </div>
  )
}
