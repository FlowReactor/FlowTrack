import type { CreateContactInput, UpdateContactInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useContacts(clientId: string | undefined) {
  return useQuery({
    queryKey: qk.contacts.byClient(clientId!),
    queryFn: () => window.api['contacts:listByClient'](clientId!),
    enabled: !!clientId,
  })
}

export function useCreateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateContactInput) => window.api['contacts:create'](input),
    onSuccess: contact =>
      qc.invalidateQueries({ queryKey: qk.contacts.byClient(contact.clientId) }),
  })
}

export function useUpdateContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateContactInput) => window.api['contacts:update'](input),
    onSuccess: contact =>
      qc.invalidateQueries({ queryKey: qk.contacts.byClient(contact.clientId) }),
  })
}

export function useDeleteContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, clientId }: { id: string, clientId: string }) =>
      window.api['contacts:delete'](id).then(() => clientId),
    onSuccess: clientId =>
      qc.invalidateQueries({ queryKey: qk.contacts.byClient(clientId) }),
  })
}
