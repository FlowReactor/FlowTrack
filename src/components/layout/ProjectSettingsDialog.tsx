import { FolderOpen, GitBranch, X } from 'lucide-react'
import { useLayoutEffect, useReducer } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useProject, useUpdateProject } from '@/hooks/useProjects'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'

interface Props {
  projectId: string
  open: boolean
  onClose: () => void
}

export function ProjectSettingsDialog({ projectId, open, onClose }: Props) {
  const { data: project } = useProject(projectId)
  const update = useUpdateProject()
  const [rootPath, setRootPath] = useReducer(replaceReducer<string | null>, null)

  useLayoutEffect(() => {
    if (project)
      setRootPath(project.rootPath ?? null)
  }, [project, project?.id, project?.rootPath])

  async function pickFolder() {
    const path = await window.api['projects:pickRootFolder']()
    if (path) {
      setRootPath(path)
      update.mutate({ id: projectId, rootPath: path })
    }
  }

  function clearFolder() {
    setRootPath(null)
    update.mutate({ id: projectId, rootPath: null })
  }

  if (!project)
    return null

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            {project.name}
            {' '}
            — Settings
          </DialogTitle>
        </DialogHeader>

        <div className="pt-1 space-y-5">
          {/* Root folder */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <GitBranch className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-sm font-medium">Project root folder</p>
            </div>
            <p className="text-[11px] text-muted-foreground/60">
              Used for git integration — reading branch status, recent commits, and auto-linking commits to work items.
            </p>

            {rootPath
              ? (
                  <div className={cn(
                    'flex items-center gap-2 rounded-md border border-border/60 bg-muted/30 px-3 py-2',
                  )}
                  >
                    <FolderOpen className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" />
                    <span className="flex-1 truncate text-xs text-muted-foreground font-mono" title={rootPath}>
                      {rootPath}
                    </span>
                    <button
                      onClick={clearFolder}
                      className="shrink-0 text-muted-foreground/40 transition-colors hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              : (
                  <p className="text-[11px] text-muted-foreground/40 italic">No folder set</p>
                )}

            <Button
              variant="outline"
              size="sm"
              onClick={pickFolder}
              className="h-7 gap-1.5 text-xs"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              {rootPath ? 'Change folder' : 'Choose folder…'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
