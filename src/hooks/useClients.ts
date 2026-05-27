import type { CreateClientInput, UpdateClientInput } from '@shared/types'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { qk } from './queryKeys'

export function useClients() {
  return useQuery({
    queryKey: qk.clients.all(),
    queryFn: () => window.api['clients:list'](),
    select: data => data.filter(c => !c.archivedAt),
  })
}

export function useClient(id: string | undefined) {
  return useQuery({
    queryKey: qk.clients.detail(id!),
    queryFn: () => window.api['clients:get'](id!),
    enabled: !!id,
  })
}

export function useCreateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateClientInput) => window.api['clients:create'](input),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.clients.all() }),
  })
}

export function useUpdateClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateClientInput) => window.api['clients:update'](input),
    onSuccess: (client) => {
      qc.invalidateQueries({ queryKey: qk.clients.all() })
      qc.invalidateQueries({ queryKey: qk.clients.detail(client.id) })
    },
  })
}

export function useArchiveClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => window.api['clients:archive'](id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.clients.all() }),
  })
}

export function useDeleteClient() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => window.api['clients:delete'](id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.clients.all() }),
  })
}
