import type { AppMode, Project } from '@shared/types'
import { FileText, Hammer, Inbox, LayoutDashboard, PenLine } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSetProjectMode } from '@/hooks/useProjects'
import { cn } from '@/lib/utils'

type NavId = 'overview' | 'inbox' | 'plan' | 'build' | 'report'

const ACTIVE_TEXT: Record<NavId, string> = {
  overview: 'text-sidebar-foreground',
  inbox: 'text-sky-600 dark:text-sky-400',
  plan: 'text-violet-600 dark:text-violet-400',
  build: 'text-emerald-600 dark:text-emerald-400',
  report: 'text-amber-600 dark:text-amber-400',
}

const NAV = [
  { id: 'overview' as NavId, label: 'Overview', icon: LayoutDashboard },
  { id: 'inbox' as NavId, label: 'Inbox', icon: Inbox },
  { id: 'plan' as NavId, label: 'Plan', icon: PenLine, isMode: true },
  { id: 'build' as NavId, label: 'Build', icon: Hammer, isMode: true },
  { id: 'report' as NavId, label: 'Report', icon: FileText },
]

interface Props { project: Project, clientName?: string }

export function ProjectSidebarNav({ project, clientName }: Props) {
  const navigate = useNavigate()
  const location = useLocation()
  const setMode = useSetProjectMode()

  const current: NavId = location.pathname.includes('/plan')
    ? 'plan'
    : location.pathname.includes('/build')
      ? 'build'
      : location.pathname.includes('/inbox')
        ? 'inbox'
        : location.pathname.includes('/report')
          ? 'report'
          : 'overview'

  function go(id: NavId, isMode?: boolean) {
    if (isMode && id !== project.currentMode) {
      setMode.mutate({ id: project.id, mode: id as AppMode })
    }
    navigate(`/projects/${project.id}/${id}`)
  }

  return (
    <div className="px-2 pb-1 pt-3">
      <div className="mb-2 px-3">
        {clientName && clientName !== 'Personal' && (
          <p className="mb-0.5 truncate text-[10px] text-sidebar-subtle font-medium">{clientName}</p>
        )}
        <p className="truncate text-[12px] text-sidebar-foreground font-semibold leading-tight">{project.name}</p>
      </div>
      <div className="space-y-0.5">
        {NAV.map(({ id, label, icon: Icon, isMode }) => {
          const active = current === id
          return (
            <button
              key={id}
              onClick={() => go(id, isMode)}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-1.5 rounded-md text-left transition-colors',
                active
                  ? cn('bg-sidebar-active', ACTIVE_TEXT[id])
                  : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground',
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="text-[13px] font-medium">{label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
