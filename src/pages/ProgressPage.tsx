import { useRef, useState } from 'react'
import { CATEGORY_LABELS } from '../constants'
import { useApp } from '../store/AppContext'

interface ImportSummary {
  notesAdded: number
  notesSkipped: number
  historyAdded: number
  historySkipped: number
}

function isToday(ts: number): boolean {
  const d = new Date(ts)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

export function ProgressPage() {
  const { history, clearHistory, exportBackup, importBackup } = useApp()
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const todayCompleted = history.filter(
    (h) => h.status === 'completed' && isToday(h.completedAt ?? h.startedAt),
  )
  const todayAbandoned = history.filter(
    (h) => h.status === 'abandoned' && isToday(h.completedAt ?? h.startedAt),
  )

  const freqMap = new Map<string, { title: string; count: number; completed: number }>()
  for (const h of history) {
    const existing = freqMap.get(h.noteId) ?? {
      title: h.noteTitle,
      count: 0,
      completed: 0,
    }
    existing.count++
    if (h.status === 'completed') existing.completed++
    freqMap.set(h.noteId, existing)
  }

  const topSOPs = [...freqMap.values()]
    .sort((a, b) => b.completed - a.completed || b.count - a.count)
    .slice(0, 5)

  const totalCompleted = history.filter((h) => h.status === 'completed').length
  const totalAbandoned = history.filter((h) => h.status === 'abandoned').length

  const handleImportFile = async (file: File) => {
    try {
      const raw = await file.text()
      const summary = importBackup(raw)
      setImportError(null)
      setImportSummary(summary)
    } catch (error) {
      setImportSummary(null)
      setImportError(error instanceof Error ? error.message : '导入失败，请检查文件格式')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-amber-950">成就墙</h2>
          <p className="text-xs text-warm-gray">看看你撕掉了多少便利贴</p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="shrink-0 rounded-lg border border-amber-900/10 px-3 py-1.5 text-xs font-semibold text-warm-gray hover:bg-amber-900/5 hover:text-rose-600"
          >
            清空历史
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="sticky-shadow rounded-2xl bg-yellow-100 p-4 text-center">
          <p className="text-3xl font-extrabold text-amber-900">
            {todayCompleted.length}
          </p>
          <p className="mt-1 text-xs font-semibold text-amber-800/70">今日完成</p>
        </div>
        <div className="sticky-shadow rounded-2xl bg-green-100 p-4 text-center">
          <p className="text-3xl font-extrabold text-green-800">{totalCompleted}</p>
          <p className="mt-1 text-xs font-semibold text-green-700/70">累计完成</p>
        </div>
        <div className="sticky-shadow rounded-2xl bg-rose-100 p-4 text-center">
          <p className="text-3xl font-extrabold text-rose-800">
            {todayAbandoned.length}
          </p>
          <p className="mt-1 text-xs font-semibold text-rose-700/70">今日放弃</p>
        </div>
        <div className="sticky-shadow rounded-2xl bg-amber-50 p-4 text-center">
          <p className="text-3xl font-extrabold text-amber-800">
            {totalCompleted + totalAbandoned > 0
              ? Math.round((totalCompleted / (totalCompleted + totalAbandoned)) * 100)
              : 0}
            %
          </p>
          <p className="mt-1 text-xs font-semibold text-amber-700/70">完成率</p>
        </div>
      </div>

      {topSOPs.length > 0 && (
        <section className="rounded-2xl bg-white/60 p-5 sticky-shadow">
          <h3 className="text-sm font-bold text-amber-950">高频 SOP</h3>
          <p className="mt-0.5 text-xs text-warm-gray">最常抽到且真正执行完的流程</p>
          <div className="mt-4 space-y-3">
            {topSOPs.map((sop, i) => (
              <div key={sop.title} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-amber-950">{sop.title}</p>
                  <p className="text-xs text-warm-gray">
                    完成 {sop.completed} 次 · 共抽 {sop.count} 次
                  </p>
                </div>
                <div className="h-2 w-16 overflow-hidden rounded-full bg-amber-100">
                  <div
                    className="h-full rounded-full bg-amber-600"
                    style={{
                      width: `${sop.count > 0 ? (sop.completed / sop.count) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section className="rounded-2xl bg-white/60 p-5 sticky-shadow">
          <h3 className="text-sm font-bold text-amber-950">消耗历史</h3>
          <div className="mt-3 space-y-2">
            {history.slice(0, 10).map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-lg bg-amber-50/50 px-3 py-2"
              >
                <div>
                  <p className="text-sm font-medium text-amber-950">{h.noteTitle}</p>
                  <p className="text-[10px] text-warm-gray">
                    {CATEGORY_LABELS[h.category]} ·{' '}
                    {new Date(h.completedAt ?? h.startedAt).toLocaleString('zh-CN', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    h.status === 'completed'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-rose-100 text-rose-600'
                  }`}
                >
                  {h.status === 'completed' ? '✓ 完成' : '放弃'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {history.length === 0 && (
        <div className="py-16 text-center">
          <span className="text-4xl">📭</span>
          <p className="mt-3 text-sm text-warm-gray">
            还没有记录，去抽一张便签开始吧
          </p>
        </div>
      )}

      <section className="rounded-2xl bg-white/60 p-5 sticky-shadow">
        <h3 className="text-sm font-bold text-amber-950">数据备份</h3>
        <p className="mt-0.5 text-xs text-warm-gray">
          导出便签库与历史记录；导入时合并数据，不覆盖已有内容
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={exportBackup}
            className="flex-1 rounded-xl bg-amber-700 py-2.5 text-sm font-bold text-white hover:bg-amber-800"
          >
            导出备份
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 rounded-xl border border-amber-900/15 py-2.5 text-sm font-semibold text-warm-gray hover:bg-amber-900/5"
          >
            导入备份
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void handleImportFile(file)
              e.target.value = ''
            }}
          />
        </div>
      </section>

      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-2xl bg-cream p-5 sticky-shadow">
            <h3 className="font-bold text-amber-950">清空历史数据？</h3>
            <p className="mt-2 text-sm text-warm-gray">
              将删除全部 {history.length} 条执行记录，包括今日完成、高频 SOP 统计等。便签库不受影响。
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  clearHistory()
                  setShowClearConfirm(false)
                }}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
              >
                确认清空
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 rounded-xl border border-amber-900/15 py-2.5 text-sm font-semibold text-warm-gray hover:bg-amber-900/5"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {importSummary && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-2xl bg-cream p-5 sticky-shadow">
            <h3 className="font-bold text-amber-950">导入完成</h3>
            <div className="mt-3 space-y-1.5 text-sm text-warm-gray">
              <p>新增便签 {importSummary.notesAdded} 张</p>
              <p>跳过重复便签 {importSummary.notesSkipped} 张</p>
              <p>新增历史 {importSummary.historyAdded} 条</p>
              <p>跳过重复历史 {importSummary.historySkipped} 条</p>
            </div>
            <button
              type="button"
              onClick={() => setImportSummary(null)}
              className="mt-5 w-full rounded-xl bg-amber-700 py-2.5 text-sm font-bold text-white hover:bg-amber-800"
            >
              好的
            </button>
          </div>
        </div>
      )}

      {importError && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center">
          <div className="w-full max-w-sm rounded-2xl bg-cream p-5 sticky-shadow">
            <h3 className="font-bold text-rose-700">导入失败</h3>
            <p className="mt-2 text-sm text-warm-gray">{importError}</p>
            <button
              type="button"
              onClick={() => setImportError(null)}
              className="mt-5 w-full rounded-xl border border-amber-900/15 py-2.5 text-sm font-semibold text-warm-gray hover:bg-amber-900/5"
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
