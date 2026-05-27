import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const MAX_RECENT = 8

interface RecentState {
  recentProjectIds: string[]
  touchProject: (id: string) => void
  clearRecent: () => void
}

export const useRecentStore = create<RecentState>()(
  persist(
    set => ({
      recentProjectIds: [],
      touchProject: id =>
        set(s => ({
          recentProjectIds: [id, ...s.recentProjectIds.filter(x => x !== id)].slice(0, MAX_RECENT),
        })),
      clearRecent: () => set({ recentProjectIds: [] }),
    }),
    { name: 'flowtrack-recent-projects' },
  ),
)
