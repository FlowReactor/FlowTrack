import type { AppMode, CreateProjectInput, UpdateProjectInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useAllProjects() {
  return useQuery({
    queryKey: qk.projects.all(),
    queryFn: () => window.api['projects:list'](),
  })
}

export function useProjectsByClient(clientId: string | undefined) {
  return useQuery({
    queryKey: qk.projects.byClient(clientId!),
    queryFn: () => window.api['projects:listByClient'](clientId!),
    select: data => data.filter(p => !p.archivedAt),
    enabled: !!clientId,
  })
}

export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: qk.projects.detail(id!),
    queryFn: () => window.api['projects:get'](id!),
    enabled: !!id,
  })
}

export function useCreateProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateProjectInput) => window.api['projects:create'](input),
    onSuccess: (project) => {
      qc.invalidateQueries({ queryKey: qk.projects.all() })
      qc.invalidateQueries({ queryKey: qk.projects.byClient(project.clientId) })
    },
  })
}

export function useUpdateProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateProjectInput) => window.api['projects:update'](input),
    onSuccess: (project) => {
      qc.invalidateQueries({ queryKey: qk.projects.byClient(project.clientId) })
      qc.invalidateQueries({ queryKey: qk.projects.detail(project.id) })
    },
  })
}

export function useSetProjectMode() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, mode }: { id: string, mode: AppMode }) =>
      window.api['projects:setMode'](id, mode),
    onSuccess: (_r, { id }) =>
      qc.invalidateQueries({ queryKey: qk.projects.detail(id) }),
  })
}

export function useArchiveProject() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, clientId }: { id: string, clientId: string }) =>
      window.api['projects:archive'](id).then(() => clientId),
    onSuccess: clientId =>
      qc.invalidateQueries({ queryKey: qk.projects.byClient(clientId) }),
  })
}
