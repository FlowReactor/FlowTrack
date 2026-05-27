import type { CreateBreakdownItemInput, UpdateBreakdownItemInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useBreakdownItems(requirementId: string) {
  return useQuery({
    queryKey: qk.content.breakdownItems(requirementId),
    queryFn: () => window.api['breakdownItems:listByRequirement'](requirementId),
    enabled: !!requirementId,
  })
}

export function useCreateBreakdownItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateBreakdownItemInput) => window.api['breakdownItems:create'](input),
    onSuccess: item => qc.invalidateQueries({ queryKey: qk.content.breakdownItems(item.requirementId) }),
  })
}

export function useUpdateBreakdownItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateBreakdownItemInput) => window.api['breakdownItems:update'](input),
    onSuccess: item => qc.invalidateQueries({ queryKey: qk.content.breakdownItems(item.requirementId) }),
  })
}

export function useCheckBreakdownItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, isChecked }: { id: string, isChecked: boolean, requirementId: string }) =>
      window.api['breakdownItems:check'](id, isChecked),
    onSuccess: item => qc.invalidateQueries({ queryKey: qk.content.breakdownItems(item.requirementId) }),
  })
}

export function usePromoteBreakdownItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string, requirementId: string }) =>
      window.api['breakdownItems:promote'](id, projectId),
    onSuccess: (workItem, { requirementId }) => {
      qc.invalidateQueries({ queryKey: qk.content.breakdownItems(requirementId) })
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(workItem.projectId) })
    },
  })
}

export function useDeleteBreakdownItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, requirementId }: { id: string, requirementId: string }) =>
      window.api['breakdownItems:delete'](id).then(() => requirementId),
    onSuccess: requirementId => qc.invalidateQueries({ queryKey: qk.content.breakdownItems(requirementId) }),
  })
}
