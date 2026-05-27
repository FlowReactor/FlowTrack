import type { CreateQuestionInput, UpdateQuestionInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useQuestions(projectId: string | undefined) {
  return useQuery({
    queryKey: qk.questions.byProject(projectId!),
    queryFn: () => window.api['questions:listByProject'](projectId!),
    enabled: !!projectId,
  })
}

export function useCreateQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateQuestionInput) => window.api['questions:create'](input),
    onSuccess: q => qc.invalidateQueries({ queryKey: qk.questions.byProject(q.projectId) }),
  })
}

export function useUpdateQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateQuestionInput) => window.api['questions:update'](input),
    onSuccess: q => qc.invalidateQueries({ queryKey: qk.questions.byProject(q.projectId) }),
  })
}

export function useAnswerQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, answer }: { id: string, answer: string }) =>
      window.api['questions:answer'](id, answer),
    onSuccess: (q) => {
      qc.invalidateQueries({ queryKey: qk.questions.byProject(q.projectId) })
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(q.projectId) })
    },
  })
}

export function usePromoteAnswer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['questions:promoteAnswer'](id, projectId),
    onSuccess: (_workItem, { projectId }) => {
      qc.invalidateQueries({ queryKey: qk.questions.byProject(projectId) })
      qc.invalidateQueries({ queryKey: qk.workItems.byProject(projectId) })
    },
  })
}

export function useDeleteQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, projectId }: { id: string, projectId: string }) =>
      window.api['questions:delete'](id).then(() => projectId),
    onSuccess: projectId => qc.invalidateQueries({ queryKey: qk.questions.byProject(projectId) }),
  })
}
