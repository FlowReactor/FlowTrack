import { Navigate, useParams } from 'react-router-dom'
import { useProject } from '@/hooks/useProjects'

export function ProjectPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { data: project, isLoading } = useProject(projectId)

  if (!projectId)
    return <Navigate to="/" replace />
  if (isLoading)
    return <div className="p-6 text-sm text-muted-foreground">Loading…</div>
  if (!project)
    return <Navigate to="/" replace />

  return <Navigate to={`/projects/${projectId}/overview`} replace />
}
