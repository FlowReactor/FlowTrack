import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useAttachments(entityType: string, entityId: string | undefined) {
  return useQuery({
    queryKey: qk.content.attachments(entityType, entityId!),
    queryFn: () => window.api['attachments:listByEntity'](entityType, entityId!),
    enabled: !!entityId,
  })
}

export function useSaveAttachmentBuffer(entityType: string, entityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { name: string, data: string, mimeType: string }) =>
      window.api['attachments:saveBuffer']({ entityType, entityId, ...input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.content.attachments(entityType, entityId) }),
  })
}

export function useSaveAttachmentFromUrl(entityType: string, entityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (url: string) =>
      window.api['attachments:saveFromUrl']({ entityType, entityId, url }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.content.attachments(entityType, entityId) }),
  })
}

export function useDeleteAttachment(entityType: string, entityId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => window.api['attachments:delete'](id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.content.attachments(entityType, entityId) }),
  })
}

export function useAttachmentDataUrl(id: string | null) {
  return useQuery({
    queryKey: ['attachment-data-url', id],
    queryFn: () => window.api['attachments:getDataUrl'](id!),
    enabled: !!id,
    staleTime: Infinity,
  })
}
