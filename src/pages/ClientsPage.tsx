import type { Client } from '@shared/types'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useClients, useCreateClient } from '@/hooks/useClients'
import { useProjectsByClient } from '@/hooks/useProjects'
import { cn, getContrastColor } from '@/lib/utils'

const EMPTY_PROJECTS: import('@shared/types').Project[] = []

export function ClientsPage() {
  const { data: clients = [] } = useClients()
  const [showNew, setShowNew] = useState(false)

  return (
    <div className="h-full overflow-y-auto">
      <div className="animate-in mx-auto max-w-5xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Clients</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {clients.length}
              {' '}
              client
              {clients.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button size="sm" onClick={() => setShowNew(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            New client
          </Button>
        </div>

        {clients.length === 0
          ? (
              <EmptyState onNew={() => setShowNew(true)} />
            )
          : (
              <div className="grid grid-cols-1 gap-3 lg:grid-cols-3 sm:grid-cols-2">
                {clients.map(client => (
                  <ClientCard key={client.id} client={client} />
                ))}
              </div>
            )}

        <NewClientDialog open={showNew} onClose={() => setShowNew(false)} />
      </div>
    </div>
  )
}

function ClientCard({ client }: { client: Client }) {
  const { data: projects = EMPTY_PROJECTS } = useProjectsByClient(client.id)
  const navigate = useNavigate()
  const accent = client.color ?? '#6366f1'
  const textColor = getContrastColor(accent)

  function handleClick() {
    navigate(`/clients/${client.id}`)
  }

  return (
    <button
      onClick={handleClick}
      className="group overflow-hidden border border-border/60 rounded-xl bg-card text-left transition-all duration-150 hover:border-border hover:shadow-md"
    >
      <div className="h-0.5 w-full" style={{ backgroundColor: accent }} />
      <div className="p-4">
        <div className="mb-3 flex items-center gap-2.5">
          <span
            className="h-8 w-8 flex shrink-0 items-center justify-center rounded-lg text-sm font-bold"
            style={{ backgroundColor: accent, color: textColor }}
          >
            {client.name[0].toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold transition-colors group-hover:text-primary">
              {client.name}
            </p>
            {client.website && (
              <p className="truncate text-xs text-muted-foreground">{client.website}</p>
            )}
          </div>
        </div>

        <div className="space-y-1">
          {projects.slice(0, 3).map(p => (
            <div key={p.id} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className={cn(
                'font-semibold uppercase tracking-wider text-[10px] w-8 shrink-0',
                p.currentMode === 'plan' ? 'text-violet-500' : 'text-emerald-500',
              )}
              >
                {p.currentMode}
              </span>
              <span className="truncate">{p.name}</span>
            </div>
          ))}
          {projects.length === 0 && (
            <span className="text-xs text-muted-foreground/50 italic">No projects yet</span>
          )}
          {projects.length > 3 && (
            <span className="text-xs text-muted-foreground/50">
              +
              {projects.length - 3}
              {' '}
              more
            </span>
          )}
        </div>
      </div>
    </button>
  )
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 h-14 w-14 flex items-center justify-center rounded-2xl bg-muted">
        <Plus className="h-6 w-6 text-muted-foreground" />
      </div>
      <p className="mb-1 font-medium">No clients yet</p>
      <p className="mb-4 text-sm text-muted-foreground">Add your first client to get started</p>
      <Button size="sm" onClick={onNew}>Create your first client</Button>
    </div>
  )
}

function NewClientDialog({ open, onClose }: { open: boolean, onClose: () => void }) {
  const [name, setName] = useState('')
  const create = useCreateClient()
  const navigate = useNavigate()

  async function handleCreate() {
    if (!name.trim())
      return
    const client = await create.mutateAsync({ name: name.trim() })
    setName('')
    onClose()
    navigate(`/clients/${client.id}`)
  }

  function handleClose() {
    setName('')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={o => !o && handleClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>New client</DialogTitle>
        </DialogHeader>
        <div className="mt-1 space-y-1.5">
          <Label>Client name</Label>
          <Input
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            placeholder="Acme Corp"
            autoFocus
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>Cancel</Button>
          <Button onClick={handleCreate} disabled={!name.trim() || create.isPending}>
            {create.isPending ? 'Creating…' : 'Create & open'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
