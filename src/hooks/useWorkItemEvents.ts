import { useQuery, useQueryClient } from '@tanstack/react-query'

export function useWorkItemEvents(workItemId: string | null | undefined) {
  return useQuery({
    queryKey: ['workItemEvents', workItemId],
    queryFn: () => window.api['workItemEvents:listByItem'](workItemId!),
    enabled: !!workItemId,
  })
}

export function useInvalidateWorkItemEvents() {
  const qc = useQueryClient()
  return (workItemId: string) => qc.invalidateQueries({ queryKey: ['workItemEvents', workItemId] })
}
