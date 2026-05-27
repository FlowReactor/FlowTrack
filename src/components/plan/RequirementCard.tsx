import type { Milestone, Question, Requirement, WorkItem } from '@shared/types'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowRight, CheckCheck, FileText, Flag, GripVertical, HelpCircle, Link2, ListChecks, Plus, Trash2 } from 'lucide-react'
import { useLayoutEffect, useReducer, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useBreakdownItems, usePromoteBreakdownItem } from '@/hooks/useBreakdownItems'
import { useLinks } from '@/hooks/useContent'
import { useCreateMilestone } from '@/hooks/useMilestones'
import { useDeleteRequirement, useUpdateRequirement } from '@/hooks/useRequirements'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'
import { PriorityBadge, StatusBadge } from './badges'
import { nextPriority, nextStatus } from './badgeUtils'
import { sortMilestones } from './milestoneUtils'

type InspectorTab = 'breakdown' | 'questions' | 'notes' | 'links'

interface Props {
  requirement: Requirement
  projectId: string
  milestones: Milestone[]
  workItems: WorkItem[]
  questions: Question[]
  onSelect?: (tab: InspectorTab) => void
  isSelected?: boolean
}

export function RequirementCard({ requirement: req, projectId, milestones, workItems: _workItems, questions, onSelect, isSelected }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: req.id })
  const update = useUpdateRequirement()
  const del = useDeleteRequirement()
  const createMilestone = useCreateMilestone()
  const promote = usePromoteBreakdownItem()

  const [title, setTitle] = useReducer(replaceReducer<string>, req.title)
  const [description, setDescription] = useReducer(replaceReducer<string>, req.description ?? '')
  const [editingDesc, setEditingDesc] = useState(false)
  const [newMilestoneName, setNewMilestoneName] = useState('')
  const titleRef = useRef<HTMLTextAreaElement>(null)

  const style = { transform: CSS.Transform.toString(transform), transition }

  useLayoutEffect(() => {
    setTitle(req.title)
    setDescription(req.description ?? '')
  }, [req.id, req.title, req.description])

  function saveTitle() {
    const t = title.trim()
    if (t && t !== req.title)
      update.mutate({ id: req.id, title: t })
    else setTitle(req.title)
  }

  function saveDescription() {
    const d = description.trim() || undefined
    if (d !== (req.description ?? undefined))
      update.mutate({ id: req.id, description: d })
    setEditingDesc(false)
  }

  const { data: breakdownItems = [] } = useBreakdownItems(req.id)
  const { data: links = [] } = useLinks('requirement', req.id)
  const reqQuestions = questions.filter(q => q.requirementId === req.id)
  const openQuestions = reqQuestions.filter(q => !q.answeredAt).length
  const unpromoted = breakdownItems.filter(i => !i.promotedWorkItemId)
  const checkedItems = breakdownItems.filter(i => i.isChecked).length
  const activeMilestones = sortMilestones(milestones).filter(m => !m.completedAt)

  async function handlePromoteAll() {
    for (const item of unpromoted) {
      await promote.mutateAsync({ id: item.id, projectId, requirementId: req.id })
    }
  }

  function handleMilestoneChange(value: string) {
    update.mutate({ id: req.id, milestoneId: value === '__none' ? null : value })
  }

  function handleCreateMilestone() {
    const name = newMilestoneName.trim()
    if (!name)
      return
    createMilestone.mutate(
      { projectId, name },
      {
        onSuccess: (milestone) => {
          update.mutate({ id: req.id, milestoneId: milestone.id })
          setNewMilestoneName('')
        },
      },
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative rounded-xl border bg-card shadow-sm transition-all',
        isDragging ? 'opacity-50 shadow-lg ring-2 ring-primary/30' : 'hover:shadow-md',
        isSelected && 'ring-2 ring-primary/40 border-primary/30',
        req.status === 'in_progress' && 'border-violet-500/30 bg-violet-500/[0.02]',
        req.status === 'done' && 'border-emerald-500/20 opacity-75',
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute bottom-0 left-0 top-0 w-7 flex cursor-grab items-center justify-center opacity-0 transition-opacity active:cursor-grabbing group-hover:opacity-100"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground/50" />
      </div>

      <div className="py-4 pl-7 pr-4 space-y-2">
        {/* Title */}
        <textarea
          ref={titleRef}
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              titleRef.current?.blur()
            }
          }}
          rows={1}
          className="w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[15px] font-semibold leading-snug outline-none focus:outline-none"
          style={{ minHeight: '1.5rem' }}
          placeholder="Requirement title…"
        />

        {/* Description */}
        {editingDesc
          ? (
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                onBlur={saveDescription}
                onKeyDown={(e) => {
                  if (e.key === 'Escape')
                    saveDescription()
                }}
                rows={2}
                autoFocus
                className="w-full resize-none border-0 bg-transparent p-0 text-sm text-muted-foreground outline-none focus:outline-none"
                style={{ minHeight: '1.25rem' }}
                placeholder="Context, background, scope…"
              />
            )
          : description
            ? (
                <p
                  className="line-clamp-2 cursor-text text-sm text-muted-foreground/70"
                  onClick={() => setEditingDesc(true)}
                >
                  {description}
                </p>
              )
            : (
                <button
                  type="button"
                  onClick={() => setEditingDesc(true)}
                  className="text-left text-sm text-muted-foreground/45 transition-colors hover:text-muted-foreground"
                >
                  Add a brief description...
                </button>
              )}

        {/* Footer */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <StatusBadge status={req.status} onClick={() => update.mutate({ id: req.id, status: nextStatus(req.status) })} />
          <PriorityBadge priority={req.priority} onClick={() => update.mutate({ id: req.id, priority: nextPriority(req.priority) })} />
          <span className="flex items-center gap-1">
            <Flag className="h-3 w-3 text-muted-foreground/45" />
            <Select
              value={req.milestoneId ?? '__none'}
              onValueChange={handleMilestoneChange}
            >
              <SelectTrigger className="h-6 max-w-[180px] min-w-[98px] w-auto gap-1 border-border/40 bg-muted/30 px-2 py-0 text-[10px] text-muted-foreground focus:ring-0 focus:ring-offset-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">No milestone</SelectItem>
                {activeMilestones.map(m => (
                  <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                ))}
                <div
                  className="mt-1 border-t border-border/60 p-1.5"
                  onPointerDown={e => e.stopPropagation()}
                  onKeyDown={e => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5">
                    <Input
                      value={newMilestoneName}
                      onChange={e => setNewMilestoneName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleCreateMilestone()
                        }
                      }}
                      placeholder="New milestone"
                      className="h-7 min-w-[130px] text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleCreateMilestone}
                      disabled={!newMilestoneName.trim() || createMilestone.isPending}
                      className="h-7 w-7 inline-flex shrink-0 items-center justify-center border border-border/60 rounded-md text-muted-foreground transition-colors disabled:cursor-not-allowed hover:bg-muted hover:text-foreground disabled:opacity-40"
                      title="Create milestone"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </SelectContent>
            </Select>
          </span>

          {/* Summary chips — clickable to open inspector on that tab */}
          {breakdownItems.length > 0 && (
            <button
              onClick={() => onSelect?.('breakdown')}
              title={`${checkedItems}/${breakdownItems.length} items done`}
              className="flex items-center gap-0.5 rounded-full bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground/60 transition-colors hover:bg-muted/70"
            >
              <ListChecks className="h-2.5 w-2.5" />
              {checkedItems}
              /
              {breakdownItems.length}
            </button>
          )}
          {openQuestions > 0 && (
            <button
              onClick={() => onSelect?.('questions')}
              className="flex items-center gap-0.5 rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-400 font-semibold transition-colors hover:bg-amber-500/20"
            >
              <HelpCircle className="h-2.5 w-2.5" />
              {openQuestions}
            </button>
          )}
          {links.length > 0 && (
            <button
              onClick={() => onSelect?.('links')}
              className="flex items-center gap-0.5 rounded-full bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground/60 transition-colors hover:bg-muted/70"
            >
              <Link2 className="h-2.5 w-2.5" />
              {links.length}
            </button>
          )}
          {req.outline && (
            <button
              onClick={() => onSelect?.('notes')}
              className="flex items-center gap-0.5 rounded-full bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground/60 transition-colors hover:bg-muted/70"
            >
              <FileText className="h-2.5 w-2.5" />
              Notes
            </button>
          )}

          <div className="flex-1" />

          {/* Contextual actions */}
          <div className="flex items-center gap-1">
            <ActionButton icon={ListChecks} label="Break down" onClick={() => onSelect?.('breakdown')} />
            <ActionButton icon={HelpCircle} label="Question" onClick={() => onSelect?.('questions')} />
            <ActionButton icon={FileText} label="Notes" onClick={() => onSelect?.('notes')} />
            {req.status === 'draft' && (
              <ActionButton
                icon={CheckCheck}
                label="Mark ready"
                onClick={() => update.mutate({ id: req.id, status: 'defined' })}
                highlight={breakdownItems.length > 0}
                title={breakdownItems.length === 0 ? 'Break down first, then mark ready' : undefined}
              />
            )}
            {req.status === 'defined' && unpromoted.length > 0 && (
              <ActionButton
                icon={ArrowRight}
                label={`${unpromoted.length} to tasks`}
                onClick={handlePromoteAll}
                highlight
              />
            )}
          </div>

          <button
            onClick={() => del.mutate({ id: req.id, projectId })}
            className="text-muted-foreground opacity-0 transition-all hover:text-destructive group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}

function ActionButton({ icon: Icon, label, onClick, highlight, title }: {
  icon: React.ElementType
  label: string
  onClick: () => void
  highlight?: boolean
  title?: string
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        'flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md transition-colors',
        highlight
          ? 'bg-primary/10 text-primary hover:bg-primary/20'
          : 'text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted/50',
      )}
    >
      <Icon className="h-3 w-3" />
      {label}
    </button>
  )
}
