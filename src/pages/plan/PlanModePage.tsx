import type { InspectorTab } from '@/components/plan/RequirementInspector'
import { useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { PlanCanvas } from '@/components/plan/PlanCanvas'
import { ProjectDecisions } from '@/components/plan/ProjectDecisions'
import { ProjectNotes } from '@/components/plan/ProjectNotes'
import { ProjectQuestions } from '@/components/plan/ProjectQuestions'
import { RequirementInspector } from '@/components/plan/RequirementInspector'
import { useQuestions } from '@/hooks/useQuestions'
import { useRequirements } from '@/hooks/useRequirements'
import { useWorkItemsByProject } from '@/hooks/useWorkItems'
import { cn } from '@/lib/utils'

type Tab = 'requirements' | 'questions' | 'decisions' | 'notes'

export function PlanModePage() {
  const { projectId } = useParams<{ projectId: string }>()
  const location = useLocation()
  const [tab, setTab] = useState<Tab>((location.state as { tab?: Tab })?.tab ?? 'requirements')
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null)
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('breakdown')

  const { data: questions = [] } = useQuestions(projectId)
  const { data: requirements = [] } = useRequirements(projectId)
  const { data: workItems = [] } = useWorkItemsByProject(projectId)

  if (!projectId)
    return null

  const openProjectQuestions = questions.filter(q => !q.requirementId && !q.answeredAt).length
  const selectedReq = requirements.find(r => r.id === selectedReqId) ?? null

  function handleSelectReq(id: string, newTab: InspectorTab) {
    if (selectedReqId === id && inspectorTab === newTab) {
      setSelectedReqId(null)
    }
    else {
      setSelectedReqId(id)
      setInspectorTab(newTab)
    }
  }

  const tabs: { id: Tab, label: string, badge?: number }[] = [
    { id: 'requirements', label: 'Requirements' },
    { id: 'questions', label: 'Questions', badge: openProjectQuestions || undefined },
    { id: 'decisions', label: 'Decisions' },
    { id: 'notes', label: 'Notes' },
  ]

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Tab bar */}
      <div className="h-10 flex shrink-0 items-center gap-1 border-b border-border bg-background/50 px-4">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id)
              if (t.id !== 'requirements')
                setSelectedReqId(null)
            }}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors',
              tab === t.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
            )}
          >
            {t.label}
            {t.badge != null && (
              <span className="rounded bg-amber-500/10 px-1 text-[10px] text-amber-400 font-semibold font-mono">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {tab === 'requirements' && (
          <div className="h-full flex overflow-hidden">
            <div className="min-w-0 flex-1 overflow-hidden">
              <PlanCanvas
                projectId={projectId}
                selectedReqId={selectedReqId}
                onSelectReq={handleSelectReq}
              />
            </div>
            {selectedReq && (
              <RequirementInspector
                requirement={selectedReq}
                projectId={projectId}
                workItems={workItems}
                questions={questions}
                tab={inspectorTab}
                onTabChange={setInspectorTab}
                onClose={() => setSelectedReqId(null)}
              />
            )}
          </div>
        )}
        {tab === 'questions' && (
          <div className="h-full overflow-y-auto">
            <ProjectQuestions projectId={projectId} clientFirst={questions.some(q => q.questionType === 'client')} />
          </div>
        )}
        {tab === 'decisions' && <div className="h-full overflow-y-auto"><ProjectDecisions projectId={projectId} /></div>}
        {tab === 'notes' && <div className="h-full overflow-hidden"><ProjectNotes projectId={projectId} /></div>}
      </div>
    </div>
  )
}
