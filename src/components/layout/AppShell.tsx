import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TitleBar } from './TitleBar'
import { TopBar } from './TopBar'

export function AppShell() {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      <TitleBar />
      <div className="min-h-0 flex flex-1 overflow-hidden">
        <Sidebar />
        <div className="min-w-0 flex flex-1 flex-col">
          <TopBar />
          <main className="min-h-0 flex-1 overflow-hidden">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
