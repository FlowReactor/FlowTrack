import type { DragEndEvent } from '@dnd-kit/core'
import type { Milestone, Requirement } from '@shared/types'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useMilestones } from '@/hooks/useMilestones'
import { useQuestions } from '@/hooks/useQuestions'
import { reorderIds, useReorderRequirements, useRequirements } from '@/hooks/useRequirements'
import { useWorkItemsByProject } from '@/hooks/useWorkItems'
import { sortMilestones } from './milestoneUtils'
import { QuickAddBar } from './QuickAddBar'
import { RequirementCard } from './RequirementCard'

type InspectorTab = 'breakdown' | 'questions' | 'notes' | 'links'

interface Props {
  projectId: string
  selectedReqId?: string | null
  onSelectReq?: (id: string, tab: InspectorTab) => void
}

export function PlanCanvas({ projectId, selectedReqId, onSelectReq }: Props) {
  const { data: requirements = [] } = useRequirements(projectId)
  const { data: milestones = [] } = useMilestones(projectId)
  const { data: workItems = [] } = useWorkItemsByProject(projectId)
  const { data: questions = [] } = useQuestions(projectId)
  const reorder = useReorderRequirements()
  const groups = groupRequirements(requirements, milestones)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id)
      return
    const orderedIds = reorderIds(requirements, String(active.id), String(over.id))
    reorder.mutate({ projectId, orderedIds })
  }

  return (
    <div className="h-full min-h-0 flex flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-6 space-y-3">
          {requirements.length === 0 && (
            <div className="select-none py-16 text-center text-sm text-muted-foreground/40">
              No requirements yet — add one below
            </div>
          )}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={requirements.map(r => r.id)} strategy={verticalListSortingStrategy}>
              {groups.map(group => (
                <section key={group.id} className="space-y-2">
                  <div className="flex items-center gap-2 pt-2">
                    <h2 className="text-[11px] text-muted-foreground font-semibold tracking-wider uppercase">
                      {group.name}
                    </h2>
                    <span className="text-[10px] text-muted-foreground/50">{group.items.length}</span>
                    <div className="h-px flex-1 bg-border/50" />
                  </div>
                  {group.items.map(req => (
                    <RequirementCard
                      key={req.id}
                      requirement={req}
                      projectId={projectId}
                      milestones={milestones}
                      workItems={workItems}
                      questions={questions}
                      isSelected={req.id === selectedReqId}
                      onSelect={tab => onSelectReq?.(req.id, tab)}
                    />
                  ))}
                </section>
              ))}
            </SortableContext>
          </DndContext>
        </div>
      </div>
      <QuickAddBar projectId={projectId} />
    </div>
  )
}

function groupRequirements(requirements: Requirement[], milestones: Milestone[]) {
  const orderedMilestones = sortMilestones(milestones)
  const activeMilestones = orderedMilestones.filter(m => !m.completedAt)
  const completedMilestones = orderedMilestones.filter(m => !!m.completedAt)
  const groups = [...activeMilestones, ...completedMilestones].map(milestone => ({
    id: milestone.id,
    name: milestone.name,
    items: requirements.filter(req => req.milestoneId === milestone.id),
  }))

  const unassigned = requirements.filter(req => !req.milestoneId)
  if (unassigned.length > 0 || groups.length === 0) {
    groups.push({ id: '__none', name: 'No milestone', items: unassigned })
  }

  return groups.filter(group => group.items.length > 0)
}
