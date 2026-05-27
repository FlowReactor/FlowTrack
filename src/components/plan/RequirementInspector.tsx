import type { Question, Requirement, WorkItem } from '@shared/types'
import { FileText, HelpCircle, Link2, ListChecks, X } from 'lucide-react'
import { useLayoutEffect, useReducer } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { useUpdateRequirement } from '@/hooks/useRequirements'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'
import { BreakdownSection } from './BreakdownSection'
import { QuestionSection } from './QuestionSection'
import { RequirementLinks } from './RequirementLinks'

export type InspectorTab = 'breakdown' | 'questions' | 'notes' | 'links'

interface Props {
  requirement: Requirement
  projectId: string
  workItems: WorkItem[]
  questions: Question[]
  tab: InspectorTab
  onTabChange: (tab: InspectorTab) => void
  onClose: () => void
}

export function RequirementInspector({ requirement, projectId, workItems, questions, tab, onTabChange, onClose }: Props) {
  const update = useUpdateRequirement()
  const [description, setDescription] = useReducer(replaceReducer<string>, requirement.description ?? '')
  const [notes, setNotes] = useReducer(replaceReducer<string>, requirement.outline ?? '')
  const reqQuestions = questions.filter(q => q.requirementId === requirement.id)
  const openQCount = reqQuestions.filter(q => !q.answeredAt).length

  useLayoutEffect(() => {
    setDescription(requirement.description ?? '')
    setNotes(requirement.outline ?? '')
  }, [requirement.id, requirement.description, requirement.outline])

  function saveDescription() {
    const value = description.trim() || null
    if (value !== requirement.description)
      update.mutate({ id: requirement.id, description: value })
  }

  function saveNotes() {
    const value = notes.trim() || null
    if (value !== requirement.outline)
      update.mutate({ id: requirement.id, outline: value })
  }

  const tabs: { id: InspectorTab, icon: React.ElementType, label: string, badge?: number }[] = [
    { id: 'breakdown', icon: ListChecks, label: 'Breakdown' },
    { id: 'questions', icon: HelpCircle, label: 'Questions', badge: openQCount || undefined },
    { id: 'notes', icon: FileText, label: 'Notes' },
    { id: 'links', icon: Link2, label: 'Links' },
  ]

  return (
    <div className="h-full w-72 flex shrink-0 flex-col overflow-hidden border-l border-border/40 bg-background/50">
      {/* Header */}
      <div className="flex shrink-0 items-start gap-2 border-b border-border/40 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Requirement</p>
          <p className="line-clamp-2 text-sm font-semibold leading-snug">{requirement.title}</p>
        </div>
        <button
          onClick={onClose}
          className="mt-0.5 shrink-0 text-muted-foreground/60 transition-colors hover:text-foreground"
          title="Close inspector"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tab bar */}
      <div className="flex shrink-0 items-center gap-0.5 border-b border-border/40 px-2 pt-1.5">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            className={cn(
              'flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider rounded-t-sm transition-colors',
              tab === t.id
                ? 'text-primary border-b-2 border-primary -mb-px'
                : 'text-muted-foreground/60 hover:text-muted-foreground',
            )}
          >
            <t.icon className="h-3 w-3" />
            {t.label}
            {t.badge != null && (
              <span className="rounded bg-amber-500/10 px-0.5 text-[9px] text-amber-400 font-bold font-mono">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {tab === 'breakdown' && (
          <BreakdownSection requirementId={requirement.id} projectId={projectId} workItems={workItems} questions={questions} />
        )}
        {tab === 'questions' && (
          <QuestionSection questions={questions} requirementId={requirement.id} projectId={projectId} workItems={workItems} />
        )}
        {tab === 'notes' && (
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">
                Brief description
              </p>
              <Textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                onBlur={saveDescription}
                placeholder="What should this requirement accomplish?"
                className="min-h-[88px] resize-none text-sm"
              />
            </div>
            <div>
              <p className="mb-1.5 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">
                Notes
              </p>
              <Textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                onBlur={saveNotes}
                placeholder="Implementation notes, edge cases, client context..."
                className="min-h-[160px] resize-none text-sm"
              />
            </div>
          </div>
        )}
        {tab === 'links' && (
          <RequirementLinks entityId={requirement.id} />
        )}
      </div>
    </div>
  )
}
