import { Moon, PanelLeft, Search, Settings, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { SearchDialog } from '@/components/shared/SearchDialog'
import { Button } from '@/components/ui/button'
import { useClient, useClients } from '@/hooks/useClients'
import { useProject } from '@/hooks/useProjects'
import { useThemeStore } from '@/store/themeStore'
import { useUiStore } from '@/store/uiStore'
import { ProjectSettingsDialog } from './ProjectSettingsDialog'

export function TopBar() {
  const toggleSidebar = useUiStore(s => s.toggleSidebar)
  const { theme, setTheme } = useThemeStore()
  const { projectId, clientId } = useParams<{ projectId?: string, clientId?: string }>()
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const { data: project } = useProject(projectId)
  const { data: clients = [] } = useClients()
  const { data: clientDirect } = useClient(clientId)
  const client = clients.find(c => c.id === project?.clientId) ?? clientDirect

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <header className="shrink-0 border-b border-border bg-background/80 backdrop-blur-sm">
        {/* Primary row */}
        <div className="h-11 flex items-center gap-2 px-3">
          <Button variant="ghost" size="icon" onClick={toggleSidebar} className="h-7 w-7 shrink-0">
            <PanelLeft className="h-4 w-4" />
          </Button>

          <div className="min-w-0 flex flex-1 items-center gap-1.5 text-sm">
            {project
              ? (
                  <>
                    {client && client.name !== 'Personal' && (
                      <span className="hidden truncate text-xs text-muted-foreground/50 sm:block">{client.name}</span>
                    )}
                    {client && client.name !== 'Personal' && (
                      <span className="hidden text-xs text-muted-foreground/30 sm:block">/</span>
                    )}
                    <span className="truncate text-foreground font-medium">{project.name}</span>
                  </>
                )
              : clientDirect
                ? (
                    <span className="truncate text-sm text-foreground font-medium">{clientDirect.name}</span>
                  )
                : (
                    <span className="text-sm text-foreground/60 font-semibold">FlowTrack</span>
                  )}
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setSearchOpen(true)}
              title="Search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5" />
            </Button>
            {projectId && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setSettingsOpen(true)}
                title="Project settings"
              >
                <Settings className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>

      </header>

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        projectId={projectId}
        clientId={clientId}
      />
      {projectId && (
        <ProjectSettingsDialog
          projectId={projectId}
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </>
  )
}
