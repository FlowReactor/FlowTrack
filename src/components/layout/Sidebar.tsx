import type { Client, Project } from '@shared/types'
import { FolderOpen, LayoutGrid, Settings, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useClients } from '@/hooks/useClients'
import { useAllProjects, useProject } from '@/hooks/useProjects'
import { cn } from '@/lib/utils'
import { useRecentStore } from '@/store/recentStore'
import { useUiStore } from '@/store/uiStore'
import { ProjectSidebarNav } from './ProjectSidebarNav'

// ─── Context Menu ──────────────────────────────────────────────────────────────

function ContextMenu({ x, y, onClearRecent, onClose }: { x: number, y: number, onClearRecent: () => void, onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        onClose()
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [onClose])

  return (
    <div
      ref={ref}
      style={{ top: y, left: x }}
      className="fixed z-[100] min-w-[160px] border border-border rounded-lg bg-popover py-1 shadow-xl"
    >
      <button
        onClick={() => {
          onClearRecent()
          onClose()
        }}
        className="w-full px-3 py-1.5 text-left text-xs text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
      >
        Clear recent projects
      </button>
    </div>
  )
}

// ─── Project Row ──────────────────────────────────────────────────────────────

function ProjectRow({ project, activeProjectId }: { project: Project, client?: Client, activeProjectId?: string }) {
  const navigate = useNavigate()
  const touchProject = useRecentStore(s => s.touchProject)
  const isActive = project.id === activeProjectId

  function handleClick() {
    touchProject(project.id)
    navigate(`/projects/${project.id}/overview`)
  }

  return (
    <button
      onClick={handleClick}
      className={cn(
        'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-colors',
        isActive
          ? 'bg-sidebar-active text-sidebar-foreground'
          : 'text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-foreground',
      )}
    >
      <FolderOpen className="h-3 w-3 shrink-0 opacity-60" />
      <span className="flex-1 truncate text-[12px]">{project.name}</span>
      <span className={cn(
        'text-[9px] font-bold shrink-0 uppercase tracking-wider',
        project.currentMode === 'plan' ? 'text-violet-500 dark:text-violet-400' : 'text-emerald-600 dark:text-emerald-400',
      )}
      >
        {project.currentMode}
      </span>
    </button>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export function Sidebar() {
  const { data: allProjects = [] } = useAllProjects()
  const { data: clients = [] } = useClients()
  const { projectId } = useParams<{ projectId?: string }>()
  const { data: project } = useProject(projectId)
  const sidebarOpen = useUiStore(s => s.sidebarOpen)
  const { recentProjectIds, clearRecent } = useRecentStore()
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null)

  const clientMap = new Map(clients.map(c => [c.id, c]))
  const projectMap = new Map(allProjects.map(p => [p.id, p]))
  const clientName = project ? clientMap.get(project.clientId)?.name : undefined

  const recentProjects = recentProjectIds
    .map(id => projectMap.get(id))
    .filter((p): p is Project => !!p && p.id !== projectId)

  if (!sidebarOpen)
    return null

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault()
    setContextMenu({ x: e.clientX, y: e.clientY })
  }

  return (
    <aside
      className="w-56 flex shrink-0 flex-col border-r border-sidebar-border bg-sidebar"
      onContextMenu={handleContextMenu}
    >
      <div className="h-12 flex shrink-0 items-center border-b border-sidebar-border px-4">
        <span className="text-[15px] text-sidebar-foreground font-bold tracking-tight">FlowTrack</span>
      </div>

      {project && (
        <>
          <ProjectSidebarNav project={project} clientName={clientName} />
          <Separator className="mx-2 mb-1 bg-sidebar-border" />
        </>
      )}

      <ScrollArea className="flex-1">
        <nav className="px-2 py-2 space-y-0.5">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-md px-3 py-1.5 text-[13px] text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Projects</span>
          </Link>
          <Link
            to="/clients"
            className="flex items-center gap-2 rounded-md px-3 py-1.5 text-[13px] text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground"
          >
            <Users className="h-3.5 w-3.5" />
            <span>Clients</span>
          </Link>

          {recentProjects.length > 0 && (
            <>
              <Separator className="my-2 bg-sidebar-border" />
              <p className="mb-1 px-3 text-[10px] text-sidebar-subtle font-semibold tracking-wider uppercase">Recent</p>
              {recentProjects.map(p => (
                <ProjectRow key={p.id} project={p} client={clientMap.get(p.clientId)} activeProjectId={projectId} />
              ))}
            </>
          )}
        </nav>
      </ScrollArea>

      <div className="shrink-0 border-t border-sidebar-border px-2 py-2">
        <Link
          to="/settings"
          className="flex items-center gap-2 rounded-md px-3 py-1.5 text-[13px] text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-sidebar-foreground"
        >
          <Settings className="h-3.5 w-3.5" />
          <span>Settings</span>
        </Link>
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClearRecent={clearRecent}
          onClose={() => setContextMenu(null)}
        />
      )}
    </aside>
  )
}
