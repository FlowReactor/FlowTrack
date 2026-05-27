import type { Client, Project } from '@shared/types'
import { useLayoutEffect, useReducer } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCreateProject, useUpdateProject } from '@/hooks/useProjects'
import { replaceReducer } from '@/lib/reducers'

interface Props {
  open: boolean
  onClose: () => void
  client: Client
  project?: Project
}

export function ProjectDialog({ open, onClose, client, project }: Props) {
  const createProject = useCreateProject()
  const updateProject = useUpdateProject()
  const [name, setName] = useReducer(replaceReducer<string>, '')
  const [description, setDescription] = useReducer(replaceReducer<string>, '')

  useLayoutEffect(() => {
    if (open) {
      setName(project?.name ?? '')
      setDescription(project?.description ?? '')
    }
  }, [open, project?.description, project?.name])

  async function handleSave() {
    if (!name.trim())
      return
    if (project) {
      await updateProject.mutateAsync({ id: project.id, name: name.trim(), description: description.trim() || undefined })
    }
    else {
      await createProject.mutateAsync({ clientId: client.id, name: name.trim(), description: description.trim() || undefined })
    }
    onClose()
  }

  const isPending = createProject.isPending || updateProject.isPending

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{project ? 'Edit project' : `New project — ${client.name}`}</DialogTitle>
        </DialogHeader>
        <div className="mt-1 space-y-4">
          <div className="space-y-1.5">
            <Label>
              Name
              <span className="text-destructive">*</span>
            </Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="Website Redesign" autoFocus />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What is this project about?"
              className="resize-none"
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave} disabled={!name.trim() || isPending}>
            {isPending ? 'Saving…' : project ? 'Save changes' : 'Create project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
