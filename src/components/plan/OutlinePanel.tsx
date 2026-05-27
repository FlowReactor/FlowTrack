import { useLayoutEffect, useReducer } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { useProject, useUpdateProject } from '@/hooks/useProjects'
import { replaceReducer } from '@/lib/reducers'

export function OutlinePanel({ projectId }: { projectId: string }) {
  const { data: project } = useProject(projectId)
  const update = useUpdateProject()
  const [outline, setOutline] = useReducer(replaceReducer<string>, '')

  useLayoutEffect(() => {
    setOutline(project?.outline ?? '')
  }, [project?.outline])

  function handleBlur() {
    if (!project)
      return
    const val = outline.trim() || undefined
    if (val !== (project.outline ?? undefined)) {
      update.mutate({ id: projectId, outline: val })
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="shrink-0 border-b border-border px-4 py-2.5">
        <span className="text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Outline</span>
      </div>
      <Textarea
        value={outline}
        onChange={e => setOutline(e.target.value)}
        onBlur={handleBlur}
        placeholder={'Project outline, goals, notes…\n\nThis is your free-form scratchpad. Supports plain text or markdown.'}
        className="h-full flex-1 resize-none border-0 rounded-none p-4 text-sm leading-relaxed font-mono focus-visible:ring-0"
      />
    </div>
  )
}
