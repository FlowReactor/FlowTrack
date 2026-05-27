import type { Priority, RequirementStatus } from '@shared/types'
import type { MouseEventHandler } from 'react'
import { cn } from '@/lib/utils'

export function PriorityBadge({ priority, onClick }: { priority: Priority, onClick?: MouseEventHandler<HTMLButtonElement> }) {
  const styles: Record<Priority, string> = {
    low: 'bg-slate-500/10 text-slate-400',
    medium: 'bg-amber-500/10 text-amber-400',
    high: 'bg-orange-500/10 text-orange-400',
    critical: 'bg-red-500/10 text-red-400',
  }
  return (
    <button
      onClick={onClick}
      title={onClick ? 'Click to cycle priority' : undefined}
      className={cn('text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full transition-all', styles[priority], onClick && 'hover:ring-1 hover:ring-current cursor-pointer')}
    >
      {priority}
    </button>
  )
}

export function StatusBadge({ status, onClick }: { status: RequirementStatus, onClick?: MouseEventHandler<HTMLButtonElement> }) {
  const styles: Record<RequirementStatus, string> = {
    draft: 'bg-slate-500/10 text-slate-400',
    defined: 'bg-blue-500/10 text-blue-400',
    in_progress: 'bg-violet-500/10 text-violet-400',
    done: 'bg-emerald-500/10 text-emerald-400',
  }
  const labels: Record<RequirementStatus, string> = {
    draft: 'Draft',
    defined: 'Defined',
    in_progress: 'In Progress',
    done: 'Done',
  }
  return (
    <button
      onClick={onClick}
      title={onClick ? 'Click to cycle status' : undefined}
      className={cn('text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full transition-all', styles[status], onClick && 'hover:ring-1 hover:ring-current cursor-pointer')}
    >
      {labels[status]}
    </button>
  )
}
