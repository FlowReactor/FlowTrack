import { useLayoutEffect, useReducer } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { useProject, useUpdateProject } from '@/hooks/useProjects'
import { replaceReducer } from '@/lib/reducers'

interface Props { projectId: string }

export function ProjectNotes({ projectId }: Props) {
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
    if (val !== (project.outline ?? undefined))
      update.mutate({ id: projectId, outline: val })
  }

  return (
    <div className="mx-auto h-full max-w-3xl flex flex-col px-6 py-6">
      <div className="mb-4">
        <h2 className="text-sm font-semibold">Notes</h2>
        <p className="mt-0.5 text-xs text-muted-foreground">Free-form scratchpad — meeting notes, brain dumps, anything</p>
      </div>
      <Textarea
        value={outline}
        onChange={e => setOutline(e.target.value)}
        onBlur={handleBlur}
        placeholder={'Brain dump here…\n\nUse this for meeting notes, initial ideas, anything that doesn\'t have a home yet.'}
        className="flex-1 resize-none border border-border/40 rounded-xl p-4 text-sm leading-relaxed font-mono focus-visible:ring-1"
      />
    </div>
  )
}
