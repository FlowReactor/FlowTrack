import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/layout/AppShell'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { BuildModePage } from '@/pages/build/BuildModePage'
import { WorkItemFocusPage } from '@/pages/build/WorkItemFocusPage'
import { ClientDetailPage } from '@/pages/ClientDetailPage'
import { ClientsPage } from '@/pages/ClientsPage'
import { InboxPage } from '@/pages/inbox/InboxPage'
import { OpsModePage } from '@/pages/ops/OpsModePage'
import { PlanModePage } from '@/pages/plan/PlanModePage'
import { ProjectOverviewPage } from '@/pages/ProjectOverviewPage'
import { ProjectPage } from '@/pages/ProjectPage'
import { ProjectsPage } from '@/pages/ProjectsPage'
import { ReportPage } from '@/pages/ReportPage'
import { SettingsPage } from '@/pages/SettingsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <ProjectsPage /> },
      { path: 'clients', element: <ClientsPage /> },
      { path: 'clients/:clientId', element: <ClientDetailPage /> },
      { path: 'projects/:projectId', element: <ProjectPage /> },
      { path: 'projects/:projectId/overview', element: <ProjectOverviewPage /> },
      { path: 'projects/:projectId/plan', element: <PlanModePage /> },
      { path: 'projects/:projectId/build', element: <BuildModePage /> },
      { path: 'projects/:projectId/inbox', element: <InboxPage /> },
      { path: 'projects/:projectId/report', element: <ReportPage /> },
      { path: 'projects/:projectId/ops', element: <OpsModePage /> },
      { path: 'projects/:projectId/items/:itemId', element: <WorkItemFocusPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster theme="dark" position="bottom-right" richColors />
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
