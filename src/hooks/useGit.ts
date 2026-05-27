import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export function useGitStatus(projectId: string | undefined) {
  return useQuery({
    queryKey: ['git', 'status', projectId],
    queryFn: () => window.api['git:getStatus'](projectId!),
    enabled: !!projectId,
    refetchInterval: 30_000,
    staleTime: 20_000,
  })
}

export function useGitLog(projectId: string | undefined, limit = 20) {
  return useQuery({
    queryKey: ['git', 'log', projectId, limit],
    queryFn: () => window.api['git:getLog'](projectId!, limit),
    enabled: !!projectId,
    refetchInterval: 60_000,
    staleTime: 30_000,
  })
}

export function useLinkCommit(projectId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ workItemId, currentShas, sha }: { workItemId: string, currentShas: string[], sha: string }) =>
      window.api['workItems:update']({ id: workItemId, linkedCommitShas: [...new Set([...currentShas, sha])] }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['git', 'log', projectId] }),
  })
}
