import type { CreateInboxItemInput, UpdateInboxItemInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useInbox(projectId: string | undefined) {
  return useQuery({
    queryKey: qk.inbox.byProject(projectId!),
    queryFn: () => window.api['inbox:listByProject'](projectId!),
    enabled: !!projectId,
  })
}

export function useCreateInboxItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateInboxItemInput) => window.api['inbox:create'](input),
    onSuccess: item => qc.invalidateQueries({ queryKey: qk.inbox.byProject(item.projectId) }),
  })
}

export function useUpdateInboxItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateInboxItemInput) => window.api['inbox:update'](input),
    onSuccess: item => qc.invalidateQueries({ queryKey: qk.inbox.byProject(item.projectId) }),
  })
}

export function useConvertToRequirement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['inbox:convertToRequirement'](id, projectId),
    onSuccess: (_req, { projectId }) => {
      qc.invalidateQueries({ queryKey: qk.inbox.byProject(projectId) })
      qc.invalidateQueries({ queryKey: qk.requirements.byProject(projectId) })
    },
  })
}

export function useConvertToWorkItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['inbox:convertToWorkItem'](id, projectId),
    onSuccess: (_item, { projectId }) => {
      qc.invalidateQueries({ queryKey: qk.inbox.byProject(projectId) })
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(projectId) })
    },
  })
}

export function useAskQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['inbox:askQuestion'](id, projectId),
    onSuccess: (_q, { projectId }) => {
      qc.invalidateQueries({ queryKey: qk.inbox.byProject(projectId) })
      qc.invalidateQueries({ queryKey: qk.questions.byProject(projectId) })
    },
  })
}

export function useDeleteInboxItem() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: string, projectId: string }) => window.api['inbox:delete'](id),
    onSuccess: (_v, { projectId }) => qc.invalidateQueries({ queryKey: qk.inbox.byProject(projectId) }),
  })
}
