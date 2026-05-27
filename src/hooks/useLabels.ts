import type { CreateDropdownOptionInput, CreateLabelInput, UpdateLabelInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useLabels() {
  return useQuery({
    queryKey: qk.labels.all(),
    queryFn: () => window.api['labels:list'](),
  })
}

export function useCreateLabel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateLabelInput) => window.api['labels:create'](input),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.labels.all() }),
  })
}

export function useUpdateLabel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateLabelInput) => window.api['labels:update'](input),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.labels.all() }),
  })
}

export function useDeleteLabel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => window.api['labels:delete'](id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.labels.all() }),
  })
}

export function useDropdownOptions(field: string) {
  return useQuery({
    queryKey: ['dropdowns', field],
    queryFn: () => window.api['dropdowns:listByField'](field),
  })
}

export function useCreateDropdownOption() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateDropdownOptionInput) => window.api['dropdowns:create'](input),
    onSuccess: (_opt, { field }) => qc.invalidateQueries({ queryKey: ['dropdowns', field] }),
  })
}

export function useDeleteDropdownOption() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, field }: { id: string, field: string }) => window.api['dropdowns:delete'](id).then(() => field),
    onSuccess: field => qc.invalidateQueries({ queryKey: ['dropdowns', field] }),
  })
}
