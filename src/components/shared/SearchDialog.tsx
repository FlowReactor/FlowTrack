import { FileText, FolderOpen, Layers, MessageSquareDiff, Search, Users } from 'lucide-react'
import { useLayoutEffect, useReducer, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClients } from '@/hooks/useClients'
import { useInbox } from '@/hooks/useInbox'
import { useProjectsByClient } from '@/hooks/useProjects'
import { useRequirements } from '@/hooks/useRequirements'
import { useWorkItemsByProject } from '@/hooks/useWorkItems'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'

interface SearchResult {
  id: string
  type: 'workItem' | 'requirement' | 'inbox' | 'client' | 'project'
  title: string
  meta?: string
  path: string
  state?: Record<string, unknown>
}

const ICONS = {
  workItem: Layers,
  requirement: FileText,
  inbox: MessageSquareDiff,
  client: Users,
  project: FolderOpen,
} as const

const TYPE_COLORS = {
  workItem: 'text-emerald-400',
  requirement: 'text-violet-400',
  inbox: 'text-sky-400',
  client: 'text-blue-400',
  project: 'text-indigo-400',
} as const

interface Props {
  open: boolean
  onClose: () => void
  projectId?: string
  clientId?: string
}

function ProjectSearchContent({ projectId, query, onSelect }: { projectId: string, query: string, onSelect: (r: SearchResult) => void }) {
  const { data: workItems = [] } = useWorkItemsByProject(projectId)
  const { data: requirements = [] } = useRequirements(projectId)
  const { data: inboxItems = [] } = useInbox(projectId)

  const q = query.toLowerCase()
  const results: SearchResult[] = [
    ...workItems.filter(t => t.title.toLowerCase().includes(q)).slice(0, 5).map(t => ({ id: t.id, type: 'workItem' as const, title: t.title, meta: `#${t.seqNum} · ${t.type} · ${t.status}`, path: `/projects/${projectId}/build`, state: { openTaskId: t.id } })),
    ...requirements.filter(r => r.title.toLowerCase().includes(q)).slice(0, 4).map(r => ({ id: r.id, type: 'requirement' as const, title: r.title, meta: r.status, path: `/projects/${projectId}/plan`, state: { tab: 'requirements' } })),
    ...inboxItems.filter(i => i.title.toLowerCase().includes(q)).slice(0, 3).map(i => ({ id: i.id, type: 'inbox' as const, title: i.title, meta: i.type.replace(/_/g, ' '), path: `/projects/${projectId}/inbox` })),
  ]

  if (results.length === 0)
    return <p className="py-8 text-center text-sm text-muted-foreground/50">No results in this project</p>
  return <ResultList results={results} onSelect={onSelect} />
}

function GlobalSearchContent({ clientId, query, onSelect }: { clientId?: string, query: string, onSelect: (r: SearchResult) => void }) {
  const { data: clients = [] } = useClients()
  const { data: projects = [] } = useProjectsByClient(clientId)

  const q = query.toLowerCase()
  const results: SearchResult[] = clientId
    ? projects.filter(p => p.name.toLowerCase().includes(q)).slice(0, 8).map(p => ({ id: p.id, type: 'project' as const, title: p.name, meta: p.currentMode, path: `/projects/${p.id}/overview` }))
    : clients.filter(c => c.name.toLowerCase().includes(q)).slice(0, 8).map(c => ({ id: c.id, type: 'client' as const, title: c.name, path: `/clients/${c.id}` }))

  if (results.length === 0)
    return <p className="py-8 text-center text-sm text-muted-foreground/50">No results</p>
  return <ResultList results={results} onSelect={onSelect} />
}

function ResultList({ results, onSelect }: { results: SearchResult[], onSelect: (r: SearchResult) => void }) {
  return (
    <div className="space-y-0.5">
      {results.map((r) => {
        const Icon = ICONS[r.type]
        return (
          <button
            key={r.id}
            onClick={() => onSelect(r)}
            className="group w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted/60"
          >
            <Icon className={cn('h-4 w-4 shrink-0', TYPE_COLORS[r.type])} />
            <span className="flex-1 truncate text-sm font-medium">{r.title}</span>
            {r.meta && <span className="shrink-0 text-[11px] text-muted-foreground/50 capitalize">{r.meta}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function SearchDialog({ open, onClose, projectId, clientId }: Props) {
  const navigate = useNavigate()
  const [query, setQuery] = useReducer(replaceReducer<string>, '')
  const inputRef = useRef<HTMLInputElement>(null)

  useLayoutEffect(() => {
    if (open) {
      setQuery('')
      const timer = window.setTimeout(() => inputRef.current?.focus(), 50)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [open])

  function handleSelect(result: SearchResult) {
    navigate(result.path, result.state ? { state: result.state } : undefined)
    onClose()
  }

  const placeholder = projectId ? 'Search work items, requirements…' : clientId ? 'Search projects…' : 'Search clients…'

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground/60" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={placeholder}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/40"
          />
          <kbd className="border border-border/40 rounded px-1.5 py-0.5 text-[10px] text-muted-foreground/40">ESC</kbd>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {query.trim().length < 1
            ? (
                <p className="py-8 text-center text-sm text-muted-foreground/40">Start typing to search…</p>
              )
            : projectId
              ? (
                  <ProjectSearchContent projectId={projectId} query={query} onSelect={handleSelect} />
                )
              : (
                  <GlobalSearchContent clientId={clientId} query={query} onSelect={handleSelect} />
                )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
