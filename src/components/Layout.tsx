import type { ReactNode } from 'react'
import type { View } from '../types'

interface LayoutProps {
  children: ReactNode
  view: View
  onNavigate: (view: View) => void
  hideNav?: boolean
}

const NAV_ITEMS: { id: View; label: string; icon: string }[] = [
  { id: 'draw', label: '随心一抽', icon: '🎲' },
  { id: 'pool', label: '便签库', icon: '📌' },
  { id: 'progress', label: '成就墙', icon: '🏆' },
]

export function Layout({ children, view, onNavigate, hideNav }: LayoutProps) {
  return (
    <div className="flex h-full flex-col">
      <header className="shrink-0 border-b border-amber-900/10 bg-cream/80 px-4 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-amber-950">
              随心签
            </h1>
            <p className="text-xs text-warm-gray">StickyFlow · 消除选择，立刻行动</p>
          </div>
          <span className="text-2xl">📋</span>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-4 py-5">{children}</div>
      </main>

      {!hideNav && (
        <nav className="shrink-0 border-t border-amber-900/10 bg-cream/90 backdrop-blur-sm">
          <div className="mx-auto flex max-w-2xl">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-1 flex-col items-center gap-0.5 py-3 text-xs font-semibold transition-colors ${
                  view === item.id
                    ? 'text-amber-800'
                    : 'text-warm-gray/70 hover:text-warm-gray'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                {item.label}
                {view === item.id && (
                  <span className="mt-0.5 h-1 w-8 rounded-full bg-amber-600" />
                )}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}
