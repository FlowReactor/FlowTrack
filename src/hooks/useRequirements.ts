import type { CreateRequirementInput, Requirement, UpdateRequirementInput } from '@shared/types'
import { arrayMove } from '@dnd-kit/sortable'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useRequirements(projectId: string | undefined) {
  return useQuery({
    queryKey: qk.requirements.byProject(projectId!),
    queryFn: () => window.api['requirements:listByProject'](projectId!),
    enabled: !!projectId,
    select: data => [...data].sort((a, b) => a.sortOrder - b.sortOrder),
  })
}

export function useCreateRequirement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateRequirementInput) => window.api['requirements:create'](input),
    onSuccess: req => qc.invalidateQueries({ queryKey: qk.requirements.byProject(req.projectId) }),
  })
}

export function useUpdateRequirement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateRequirementInput) => window.api['requirements:update'](input),
    onSuccess: req => qc.invalidateQueries({ queryKey: qk.requirements.byProject(req.projectId) }),
  })
}

export function useDeleteRequirement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['requirements:delete'](id).then(() => projectId),
    onSuccess: projectId => qc.invalidateQueries({ queryKey: qk.requirements.byProject(projectId) }),
  })
}

export function useReorderRequirements() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, orderedIds }: { projectId: string, orderedIds: string[] }) =>
      window.api['requirements:reorder'](projectId, orderedIds),
    onMutate: async ({ projectId, orderedIds }) => {
      await qc.cancelQueries({ queryKey: qk.requirements.byProject(projectId) })
      const prev = qc.getQueryData<Requirement[]>(qk.requirements.byProject(projectId))
      qc.setQueryData(qk.requirements.byProject(projectId), (old: Requirement[] = []) => {
        const map = new Map(old.map(r => [r.id, r]))
        return orderedIds.map((id, i) => ({ ...map.get(id)!, sortOrder: i })).filter(Boolean)
      })
      return { prev, projectId }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(qk.requirements.byProject(ctx.projectId), ctx.prev)
    },
    onSettled: (_r, _e, { projectId }) =>
      qc.invalidateQueries({ queryKey: qk.requirements.byProject(projectId) }),
  })
}

export function reorderIds(items: Requirement[], activeId: string, overId: string): string[] {
  const oldIdx = items.findIndex(r => r.id === activeId)
  const newIdx = items.findIndex(r => r.id === overId)
  return arrayMove(items, oldIdx, newIdx).map(r => r.id)
}
