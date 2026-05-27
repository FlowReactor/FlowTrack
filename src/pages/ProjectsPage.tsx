import type { Client, Project } from '@shared/types'
import { FolderOpen, Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useClients, useCreateClient } from '@/hooks/useClients'
import { useAllProjects, useCreateProject } from '@/hooks/useProjects'
import { cn, getContrastColor } from '@/lib/utils'
import { useRecentStore } from '@/store/recentStore'

export function ProjectsPage() {
  const { data: allProjects = [] } = useAllProjects()
  const { data: clients = [] } = useClients()
  const [showNew, setShowNew] = useState(false)

  const clientMap = new Map(clients.map(c => [c.id, c]))

  return (
    <div className="h-full overflow-y-auto">
      <div className="animate-in mx-auto max-w-5xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Projects</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {allProjects.length}
              {' '}
              project
              {allProjects.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button size="sm" onClick={() => setShowNew(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            New project
          </Button>
        </div>

        {allProjects.length === 0
          ? (
              <EmptyState onNew={() => setShowNew(true)} />
            )
          : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3 sm:grid-cols-2">
                {allProjects.map(project => (
                  <ProjectCard key={project.id} project={project} client={clientMap.get(project.clientId)} />
                ))}
              </div>
            )}

        <NewProjectDialog open={showNew} onClose={() => setShowNew(false)} clients={clients} />
      </div>
    </div>
  )
}

function ProjectCard({ project, client }: { project: Project, client: Client | undefined }) {
  const navigate = useNavigate()
  const touchProject = useRecentStore(s => s.touchProject)
  const accent = client?.color ?? '#6366f1'

  function handleClick() {
    touchProject(project.id)
    navigate(`/projects/${project.id}/overview`)
  }

  return (
    <button
      onClick={handleClick}
      className="group overflow-hidden border border-border/60 rounded-xl bg-card text-left transition-all duration-150 hover:border-border hover:shadow-md"
    >
      <div className="h-0.5 w-full" style={{ backgroundColor: accent }} />
      <div className="p-4">
        <div className="mb-3 flex items-start gap-2.5">
          <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold transition-colors group-hover:text-primary">
              {project.name}
            </p>
            {project.description && (
              <p className="mt-0.5 truncate text-xs text-muted-foreground/70">{project.description}</p>
            )}
          </div>
          <span className={cn(
            'text-[9px] font-bold shrink-0 uppercase tracking-wider px-1.5 py-0.5 rounded-full',
            project.currentMode === 'plan'
              ? 'bg-violet-500/15 text-violet-400'
              : 'bg-emerald-500/15 text-emerald-400',
          )}
          >
            {project.currentMode}
          </span>
        </div>

        {client && client.name !== 'Personal' && (
          <div className="flex items-center gap-1.5">
            <span
              className="h-4 w-4 flex shrink-0 items-center justify-center rounded text-[9px] font-bold"
              style={{ backgroundColor: accent, color: getContrastColor(accent) }}
            >
              {client.name[0].toUpperCase()}
            </span>
            <span className="truncate text-xs text-muted-foreground/60">{client.name}</span>
          </div>
        )}
      </div>
    </button>
  )
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 h-14 w-14 flex items-center justify-center rounded-2xl bg-muted">
        <FolderOpen className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="mb-1 text-base font-semibold">Start your first project</p>
      <p className="mb-2 max-w-sm text-sm text-muted-foreground">
        Define what you're building, break it into requirements, then turn those into tasks.
      </p>
      <p className="mb-6 text-xs text-muted-foreground/50">
        Examples: User authentication, Import CSV, Dashboard filters
      </p>
      <Button size="sm" onClick={onNew}>Create your first project</Button>
    </div>
  )
}

const PERSONAL = '__personal__'

function NewProjectDialog({ open, onClose, clients }: { open: boolean, onClose: () => void, clients: Client[] }) {
  const [name, setName] = useState('')
  const [clientId, setClientId] = useState<string>(PERSONAL)
  const [newClientName, setNewClientName] = useState('')
  const [showNewClient, setShowNewClient] = useState(false)
  const createProject = useCreateProject()
  const createClient = useCreateClient()
  const { data: allClients = [] } = useClients()
  const navigate = useNavigate()
  const touchProject = useRecentStore(s => s.touchProject)

  function handleNewClient() {
    setShowNewClient(true)
    setClientId(PERSONAL)
  }

  async function resolveClientId(): Promise<string> {
    if (clientId !== PERSONAL)
      return clientId

    if (showNewClient && newClientName.trim()) {
      const c = await createClient.mutateAsync({ name: newClientName.trim() })
      return c.id
    }

    // Auto-create or reuse "Personal" workspace
    const existing = allClients.find(c => c.name === 'Personal')
    if (existing)
      return existing.id
    const personal = await createClient.mutateAsync({ name: 'Personal' })
    return personal.id
  }

  async function handleCreate() {
    if (!name.trim())
      return
    const finalClientId = await resolveClientId()
    const project = await createProject.mutateAsync({ clientId: finalClientId, name: name.trim() })
    touchProject(project.id)
    handleClose()
    navigate(`/projects/${project.id}/overview`)
  }

  function handleClose() {
    setName('')
    setClientId(PERSONAL)
    setNewClientName('')
    setShowNewClient(false)
    onClose()
  }

  const isPending = createProject.isPending || createClient.isPending
  const canSubmit = name.trim() && (!showNewClient || newClientName.trim())

  return (
    <Dialog open={open} onOpenChange={o => !o && handleClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
        </DialogHeader>
        <div className="mt-1 space-y-3">
          <div className="space-y-1.5">
            <Label>Project name</Label>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder="My awesome project"
              autoFocus
            />
          </div>

          <div className="space-y-1.5">
            <Label>
              Client
              <span className="text-muted-foreground/50 font-normal">(optional)</span>
            </Label>
            {!showNewClient
              ? (
                  <div className="flex gap-2">
                    <Select value={clientId} onValueChange={setClientId}>
                      <SelectTrigger className="flex-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={PERSONAL}>Personal / No client</SelectItem>
                        {clients.map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" onClick={() => { handleNewClient() }} className="shrink-0 text-xs">
                      + New
                    </Button>
                  </div>
                )
              : (
                  <div className="flex gap-2">
                    <Input
                      value={newClientName}
                      onChange={e => setNewClientName(e.target.value)}
                      placeholder="Client name…"
                      className="flex-1"
                    />
                    <Button variant="ghost" size="sm" onClick={() => setShowNewClient(false)} className="shrink-0 text-xs">
                      Cancel
                    </Button>
                  </div>
                )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!canSubmit || isPending}>
            {isPending ? 'Creating…' : 'Create & open'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
