import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Theme = 'dark' | 'light'

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export const useThemeStore = create<ThemeState>()(
  persist(
    set => ({
      theme: 'dark',
      setTheme: (theme) => {
        set({ theme })
        applyTheme(theme)
      },
    }),
    { name: 'flowtrack-theme' },
  ),
)

export function initTheme() {
  const stored = localStorage.getItem('flowtrack-theme')
  const theme: Theme = stored ? (JSON.parse(stored)?.state?.theme ?? 'dark') : 'dark'
  applyTheme(theme)
}
