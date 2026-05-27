import type { CreateMilestoneInput, UpdateMilestoneInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useMilestones(projectId: string | undefined) {
  return useQuery({
    queryKey: qk.milestones.byProject(projectId!),
    queryFn: () => window.api['milestones:listByProject'](projectId!),
    enabled: !!projectId,
  })
}

export function useCreateMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateMilestoneInput) => window.api['milestones:create'](input),
    onSuccess: m => qc.invalidateQueries({ queryKey: qk.milestones.byProject(m.projectId) }),
  })
}

export function useUpdateMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateMilestoneInput) => window.api['milestones:update'](input),
    onSuccess: m => qc.invalidateQueries({ queryKey: qk.milestones.byProject(m.projectId) }),
  })
}

export function useCompleteMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string, projectId: string }) => window.api['milestones:complete'](id),
    onSuccess: (_v, { projectId }) => qc.invalidateQueries({ queryKey: qk.milestones.byProject(projectId) }),
  })
}

export function useDeleteMilestone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string, projectId: string }) => window.api['milestones:delete'](id),
    onSuccess: (_v, { projectId }) => qc.invalidateQueries({ queryKey: qk.milestones.byProject(projectId) }),
  })
}
