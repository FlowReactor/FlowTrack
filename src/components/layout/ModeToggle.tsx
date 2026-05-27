import type { AppMode } from '@shared/types'
import { useNavigate, useParams } from 'react-router-dom'
import { useProject, useSetProjectMode } from '@/hooks/useProjects'
import { cn } from '@/lib/utils'

const MODES: { value: AppMode, label: string }[] = [
  { value: 'plan', label: 'Plan' },
  { value: 'build', label: 'Build' },
]

export function ModeToggle() {
  const { projectId } = useParams<{ projectId: string }>()
  const { data: project } = useProject(projectId)
  const setMode = useSetProjectMode()
  const navigate = useNavigate()

  if (!projectId || !project)
    return null

  function handleSwitch(mode: AppMode) {
    if (!projectId || mode === project?.currentMode)
      return
    setMode.mutate({ id: projectId, mode })
    navigate(`/projects/${projectId}/${mode}`, { replace: true })
  }

  return (
    <div className="flex items-center gap-0.5 border border-border rounded-md bg-muted p-0.5">
      {MODES.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => handleSwitch(value)}
          className={cn(
            'px-3 py-1 text-xs font-semibold rounded transition-all duration-150',
            project.currentMode === value
              ? value === 'plan'
                ? 'bg-background text-violet-500 shadow-sm'
                : 'bg-background text-emerald-500 shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
