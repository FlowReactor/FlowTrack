import { ArrowLeft, FolderOpen, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ClientInfoForm } from '@/components/clients/ClientInfoForm'
import { ContactsPanel } from '@/components/clients/ContactsPanel'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { useClient } from '@/hooks/useClients'
import { useCreateProject, useProjectsByClient } from '@/hooks/useProjects'
import { cn } from '@/lib/utils'

export function ClientDetailPage() {
  const { clientId } = useParams<{ clientId: string }>()
  const navigate = useNavigate()
  const { data: client, isLoading } = useClient(clientId)
  const { data: projects = [] } = useProjectsByClient(clientId)
  const createProject = useCreateProject()
  const [newProjectName, setNewProjectName] = useState('')
  const [addingProject, setAddingProject] = useState(false)

  if (isLoading) {
    return <div className="p-8 text-sm text-muted-foreground">Loading…</div>
  }
  if (!client) {
    return <div className="p-8 text-sm text-muted-foreground">Client not found.</div>
  }

  async function handleCancelAddProject() {
    setNewProjectName('')
    setAddingProject(false)
  }

  async function handleAddProject() {
    if (!newProjectName.trim() || !clientId)
      return
    const project = await createProject.mutateAsync({ clientId, name: newProjectName.trim() })
    setNewProjectName('')
    setAddingProject(false)
    navigate(`/projects/${project.id}/overview`)
  }

  const accent = client.color ?? '#6366f1'

  return (
    <div className="h-full overflow-y-auto">
      <div className="animate-in mx-auto max-w-3xl px-6 py-6 space-y-8">
        <Link to="/clients" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          {' '}
          All clients
        </Link>

        <ClientInfoForm client={client} accent={accent} />

        <Separator />

        <section>
          <h2 className="mb-4 text-xs text-muted-foreground font-semibold tracking-wider uppercase">Contacts</h2>
          <ContactsPanel clientId={client.id} />
        </section>

        <Separator />

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs text-muted-foreground font-semibold tracking-wider uppercase">Projects</h2>
            {!addingProject && (
              <Button size="sm" variant="outline" className="h-7 gap-1 text-xs" onClick={() => setAddingProject(true)}>
                <Plus className="h-3.5 w-3.5" />
                {' '}
                New project
              </Button>
            )}
          </div>

          {addingProject && (
            <div className="mb-3 flex items-center gap-2">
              <Input
                value={newProjectName}
                onChange={e => setNewProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter')
                    handleAddProject()
                  if (e.key === 'Escape') {
                    setNewProjectName('')
                    setAddingProject(false)
                  }
                }}
                placeholder="Project name…"
                className="h-8 text-sm"
                autoFocus
              />
              <Button size="sm" className="h-8 shrink-0 text-xs" onClick={handleAddProject} disabled={!newProjectName.trim() || createProject.isPending}>
                Add
              </Button>
              <Button size="sm" variant="ghost" className="h-8 shrink-0 text-xs" onClick={() => { handleCancelAddProject() }}>
                Cancel
              </Button>
            </div>
          )}

          {projects.length === 0 && !addingProject
            ? (
                <p className="text-sm text-muted-foreground italic">No projects yet.</p>
              )
            : (
                <div className="space-y-1">
                  {projects.map(p => (
                    <Link
                      key={p.id}
                      to={`/projects/${p.id}/overview`}
                      className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/50"
                    >
                      <FolderOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="flex-1 text-sm font-medium group-hover:text-foreground">{p.name}</span>
                      {p.description && (
                        <span className="hidden max-w-[240px] truncate text-xs text-muted-foreground sm:block">{p.description}</span>
                      )}
                      <span className={cn(
                        'text-[10px] font-bold uppercase tracking-wider shrink-0',
                        p.currentMode === 'plan' ? 'text-violet-500' : 'text-emerald-500',
                      )}
                      >
                        {p.currentMode}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
        </section>
      </div>
    </div>
  )
}
