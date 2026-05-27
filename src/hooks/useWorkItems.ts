import type { CreateWorkItemInput, DeliveryStatus, UpdateWorkItemInput, WorkItem, WorkItemStatus } from '@shared/types'
import { arrayMove } from '@dnd-kit/sortable'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useWorkItemsByProject(projectId: string | undefined) {
  return useQuery({
    queryKey: qk.workItems.byProject(projectId!),
    queryFn: () => window.api['workItems:listByProject'](projectId!),
    enabled: !!projectId,
  })
}

export function useWorkItemsByRequirement(requirementId: string | undefined) {
  return useQuery({
    queryKey: qk.workItems.byRequirement(requirementId!),
    queryFn: () => window.api['workItems:listByRequirement'](requirementId!),
    enabled: !!requirementId,
  })
}

export function useWorkItemsByMilestone(milestoneId: string | undefined) {
  return useQuery({
    queryKey: qk.workItems.byMilestone(milestoneId!),
    queryFn: () => window.api['workItems:listByMilestone'](milestoneId!),
    enabled: !!milestoneId,
  })
}

export function useWorkItem(id: string | undefined) {
  return useQuery({
    queryKey: qk.workItems.detail(id!),
    queryFn: () => window.api['workItems:get'](id!),
    enabled: !!id,
  })
}

export function useCreateWorkItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateWorkItemInput) => window.api['workItems:create'](input),
    onSuccess: item => qc.invalidateQueries({ queryKey: qk.workItems.byProject(item.projectId) }),
  })
}

export function useUpdateWorkItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateWorkItemInput) => window.api['workItems:update'](input),
    onSuccess: (item) => {
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(item.projectId) })
      qc.invalidateQueries({ queryKey: qk.workItems.detail(item.id) })
    },
  })
}

export function useMoveWorkItemStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, sortOrder }: { id: string, projectId: string, status: WorkItemStatus, sortOrder: number }) =>
      window.api['workItems:moveStatus'](id, status, sortOrder),
    onMutate: async ({ id, projectId, status, sortOrder }) => {
      await qc.cancelQueries({ queryKey: qk.workItems.byProject(projectId) })
      const prev = qc.getQueryData<WorkItem[]>(qk.workItems.byProject(projectId))
      qc.setQueryData(qk.workItems.byProject(projectId), (old: WorkItem[] = []) =>
        old.map(t => (t.id === id ? { ...t, status, sortOrder } : t)))
      return { prev, projectId }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(qk.workItems.byProject(ctx.projectId), ctx.prev)
    },
    onSettled: (_r, _e, { projectId }) =>
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(projectId) }),
  })
}

export function useReorderWorkItems() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ projectId, status, orderedIds }: { projectId: string, status: WorkItemStatus, orderedIds: string[] }) =>
      window.api['workItems:reorder'](projectId, status, orderedIds),
    onMutate: async ({ projectId, status, orderedIds }) => {
      await qc.cancelQueries({ queryKey: qk.workItems.byProject(projectId) })
      const prev = qc.getQueryData<WorkItem[]>(qk.workItems.byProject(projectId))
      qc.setQueryData(qk.workItems.byProject(projectId), (old: WorkItem[] = []) => {
        const idxMap = new Map(orderedIds.map((id, i) => [id, i]))
        return old.map(t =>
          t.status === status && idxMap.has(t.id) ? { ...t, sortOrder: idxMap.get(t.id)! } : t,
        )
      })
      return { prev, projectId }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev)
        qc.setQueryData(qk.workItems.byProject(ctx.projectId), ctx.prev)
    },
    onSettled: (_r, _e, { projectId }) =>
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(projectId) }),
  })
}

export function useBulkSetDelivery(projectId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ ids, deliveryStatus }: { ids: string[], deliveryStatus: DeliveryStatus }) =>
      window.api['workItems:bulkSetDelivery'](ids, deliveryStatus),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.workItems.byProject(projectId) }),
  })
}

export function useDeleteWorkItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['workItems:delete'](id).then(() => projectId),
    onSuccess: projectId => qc.invalidateQueries({ queryKey: qk.workItems.byProject(projectId) }),
  })
}

export function reorderWorkItemIds(items: WorkItem[], activeId: string, overId: string): string[] {
  const oldIdx = items.findIndex(t => t.id === activeId)
  const newIdx = items.findIndex(t => t.id === overId)
  return arrayMove(items, oldIdx, newIdx).map(t => t.id)
}
