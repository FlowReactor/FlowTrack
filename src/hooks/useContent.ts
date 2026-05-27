import type { CreateDecisionInput, CreateLinkInput, CreateSnippetInput, UpdateDecisionInput, UpdateSnippetInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

// ─── Links ────────────────────────────────────────────────────────────────────

export function useLinks(entityType: string, entityId: string | undefined) {
  return useQuery({
    queryKey: qk.content.links(entityType, entityId!),
    queryFn: () => window.api['links:listByEntity'](entityType, entityId!),
    enabled: !!entityId,
  })
}

export function useCreateLink() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateLinkInput) => window.api['links:create'](input),
    onSuccess: link =>
      qc.invalidateQueries({ queryKey: qk.content.links(link.entityType, link.entityId) }),
  })
}

export function useDeleteLink() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, entityType, entityId }: { id: string, entityType: string, entityId: string }) =>
      window.api['links:delete'](id).then(() => ({ entityType, entityId })),
    onSuccess: ({ entityType, entityId }) =>
      qc.invalidateQueries({ queryKey: qk.content.links(entityType, entityId) }),
  })
}

// ─── Snippets ─────────────────────────────────────────────────────────────────

export function useSnippets(entityType: string, entityId: string | undefined) {
  return useQuery({
    queryKey: qk.content.snippets(entityType, entityId!),
    queryFn: () => window.api['snippets:listByEntity'](entityType, entityId!),
    enabled: !!entityId,
  })
}

export function useCreateSnippet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateSnippetInput) => window.api['snippets:create'](input),
    onSuccess: s =>
      qc.invalidateQueries({ queryKey: qk.content.snippets(s.entityType, s.entityId) }),
  })
}

export function useUpdateSnippet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateSnippetInput & { entityType: string, entityId: string }) =>
      window.api['snippets:update'](input),
    onSuccess: s =>
      qc.invalidateQueries({ queryKey: qk.content.snippets(s.entityType, s.entityId) }),
  })
}

export function useDeleteSnippet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, entityType, entityId }: { id: string, entityType: string, entityId: string }) =>
      window.api['snippets:delete'](id).then(() => ({ entityType, entityId })),
    onSuccess: ({ entityType, entityId }) =>
      qc.invalidateQueries({ queryKey: qk.content.snippets(entityType, entityId) }),
  })
}

// ─── Decisions ────────────────────────────────────────────────────────────────

export function useDecisions(entityType: string, entityId: string | undefined) {
  return useQuery({
    queryKey: qk.content.decisions(entityType, entityId!),
    queryFn: () => window.api['decisions:listByEntity'](entityType, entityId!),
    enabled: !!entityId,
  })
}

export function useCreateDecision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateDecisionInput) => window.api['decisions:create'](input),
    onSuccess: d =>
      qc.invalidateQueries({ queryKey: qk.content.decisions(d.entityType, d.entityId) }),
  })
}

export function useUpdateDecision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateDecisionInput & { entityType: string, entityId: string }) =>
      window.api['decisions:update'](input),
    onSuccess: d =>
      qc.invalidateQueries({ queryKey: qk.content.decisions(d.entityType, d.entityId) }),
  })
}

export function useDeleteDecision() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, entityType, entityId }: { id: string, entityType: string, entityId: string }) =>
      window.api['decisions:delete'](id).then(() => ({ entityType, entityId })),
    onSuccess: ({ entityType, entityId }) =>
      qc.invalidateQueries({ queryKey: qk.content.decisions(entityType, entityId) }),
  })
}
