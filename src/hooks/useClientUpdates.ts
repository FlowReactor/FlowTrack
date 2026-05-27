import type { CreateClientUpdateInput, UpdateClientUpdateInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useClientUpdates(projectId: string | undefined) {
  return useQuery({
    queryKey: qk.clientUpdates.byProject(projectId!),
    queryFn: () => window.api['clientUpdates:listByProject'](projectId!),
    enabled: !!projectId,
  })
}

export function useCreateClientUpdate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateClientUpdateInput) => window.api['clientUpdates:create'](input),
    onSuccess: u => qc.invalidateQueries({ queryKey: qk.clientUpdates.byProject(u.projectId) }),
  })
}

export function useUpdateClientUpdate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateClientUpdateInput) => window.api['clientUpdates:update'](input),
    onSuccess: u => qc.invalidateQueries({ queryKey: qk.clientUpdates.byProject(u.projectId) }),
  })
}

export function useMarkClientUpdateSent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string, projectId: string }) => window.api['clientUpdates:markSent'](id),
    onSuccess: (_u, { projectId }) => qc.invalidateQueries({ queryKey: qk.clientUpdates.byProject(projectId) }),
  })
}

export function useDeleteClientUpdate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string, projectId: string }) => window.api['clientUpdates:delete'](id),
    onSuccess: (_v, { projectId }) => qc.invalidateQueries({ queryKey: qk.clientUpdates.byProject(projectId) }),
  })
}
