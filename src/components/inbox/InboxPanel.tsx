import type { InboxItem } from '@shared/types'
import { ExternalLink, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useReducer } from 'react'
import { useNavigate } from 'react-router-dom'
import { ScreenshotGallery } from '@/components/build/ScreenshotGallery'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAskQuestion, useConvertToRequirement, useConvertToWorkItem, useUpdateInboxItem } from '@/hooks/useInbox'
import { useMilestones } from '@/hooks/useMilestones'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'
import { InboxPanelActions } from './InboxPanelActions'

const TYPE_LABELS: Record<string, string> = {
  change_request: 'Change request',
  bug_report: 'Bug report',
  question: 'Question',
  clarification: 'Clarification',
  new_idea: 'New idea',
  approval_note: 'Approval note',
}
const STATUS_LABEL: Record<string, string> = {
  new: 'New',
  triaging: 'Triaging',
  accepted: 'Accepted',
  waiting_on_client: 'Waiting on client',
  deferred: 'Deferred',
  converted: 'Converted',
  closed: 'Closed',
}
const PRIMARY: Record<string, { label: string, action: 'work_item' | 'requirement' | 'ask' | 'close_noted' }> = {
  bug_report: { label: 'Create bug', action: 'work_item' },
  change_request: { label: 'Create work item', action: 'work_item' },
  question: { label: 'Ask client', action: 'ask' },
  clarification: { label: 'Ask client', action: 'ask' },
  new_idea: { label: '→ Requirement', action: 'requirement' },
  approval_note: { label: 'Close as noted', action: 'close_noted' },
}

interface Props { item: InboxItem, projectId: string, onClose: () => void }

export function InboxPanel({ item, projectId, onClose }: Props) {
  const navigate = useNavigate()
  const [editingWording, setEditingWording] = useReducer(replaceReducer<boolean>, false)
  const [wording, setWording] = useReducer(replaceReducer<string>, item.rawClientWording ?? '')
  const [editingNote, setEditingNote] = useReducer(replaceReducer<boolean>, false)
  const [clientNote, setClientNote] = useReducer(replaceReducer<string>, item.clientNote ?? '')
  const { data: milestones = [] } = useMilestones(projectId)
  const update = useUpdateInboxItem()
  const convertToReq = useConvertToRequirement()
  const convertToWork = useConvertToWorkItem()
  const askQ = useAskQuestion()

  useLayoutEffect(() => {
    setWording(item.rawClientWording ?? '')
    setEditingWording(false)
    setClientNote(item.clientNote ?? '')
    setEditingNote(false)
  }, [item.clientNote, item.id, item.rawClientWording])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape')
        onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const primary = PRIMARY[item.type]
  const activeMilestones = milestones.filter(m => !m.completedAt)

  function saveWording() {
    setEditingWording(false)
    const trimmed = wording.trim()
    if (trimmed !== (item.rawClientWording ?? ''))
      update.mutate({ id: item.id, rawClientWording: trimmed || null })
  }
  function saveNote() {
    setEditingNote(false)
    const trimmed = clientNote.trim()
    if (trimmed !== (item.clientNote ?? ''))
      update.mutate({ id: item.id, clientNote: trimmed || null })
  }
  function runPrimary() {
    if (!primary)
      return
    if (primary.action === 'work_item')
      convertToWork.mutate({ id: item.id, projectId })
    else if (primary.action === 'requirement')
      convertToReq.mutate({ id: item.id, projectId })
    else if (primary.action === 'ask')
      askQ.mutate({ id: item.id, projectId })
    else if (primary.action === 'close_noted')
      update.mutate({ id: item.id, status: 'closed' })
  }

  return (
    <div className="h-full w-[380px] flex shrink-0 flex-col border-l border-border/60 bg-card">
      <div className="flex shrink-0 items-center gap-2 border-b border-border/40 px-4 py-2.5">
        <span className="flex-1 text-xs text-muted-foreground font-semibold tracking-wider uppercase">
          {TYPE_LABELS[item.type] ?? item.type}
        </span>
        <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded', item.status === 'waiting_on_client' ? 'text-orange-400 bg-orange-500/10' : 'text-muted-foreground/50 bg-muted/30',
        )}
        >
          {STATUS_LABEL[item.status] ?? item.status}
        </span>
        <button onClick={onClose} className="rounded p-1 text-muted-foreground hover:bg-muted/60 hover:text-foreground">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <p className="text-sm font-medium leading-snug">{item.title}</p>
        {item.source && (
          <p className="text-[11px] text-muted-foreground/60">
            from
            {item.source}
          </p>
        )}

        <EditableBlock
          label="Client's exact words"
          value={item.rawClientWording}
          editing={editingWording}
          draft={wording}
          onDraftChange={setWording}
          onEdit={() => {
            setWording(item.rawClientWording ?? '')
            setEditingWording(true)
          }}
          onSave={saveWording}
          placeholder="Paste client's exact message…"
          emptyHint="Click to add client's exact wording…"
          italic
          rows={4}
        />

        <EditableBlock
          label="Internal note"
          value={item.clientNote}
          editing={editingNote}
          draft={clientNote}
          onDraftChange={setClientNote}
          onEdit={() => {
            setClientNote(item.clientNote ?? '')
            setEditingNote(true)
          }}
          onSave={saveNote}
          placeholder="Notes or decision rationale…"
          emptyHint="Add notes or decision rationale…"
          rows={3}
        />

        {activeMilestones.length > 0 && (
          <div>
            <p className="mb-1.5 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">Milestone</p>
            <Select
              value={item.milestoneId ?? '__none'}
              onValueChange={v => update.mutate({ id: item.id, milestoneId: v === '__none' ? null : v })}
            >
              <SelectTrigger className="h-7 border-border/40 bg-muted/30 text-xs focus:ring-0 focus:ring-offset-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">No milestone</SelectItem>
                {activeMilestones.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        )}

        {item.convertedToWorkItemId && (
          <button
            onClick={() => navigate(`/projects/${projectId}/build`, { state: { openItemId: item.convertedToWorkItemId } })}
            className="flex items-center gap-1.5 text-[11px] text-emerald-400 transition-colors hover:text-emerald-300"
          >
            <ExternalLink className="h-3 w-3" />
            <span>Open work item</span>
          </button>
        )}
        {item.convertedToRequirementId && (
          <button
            onClick={() => navigate(`/projects/${projectId}/plan`)}
            className="flex items-center gap-1.5 text-[11px] text-emerald-400 transition-colors hover:text-emerald-300"
          >
            <ExternalLink className="h-3 w-3" />
            <span>Open in Plan mode</span>
          </button>
        )}
        {item.linkedQuestionId && (
          <div className="flex items-center gap-1.5 text-[11px] text-orange-400">
            <ExternalLink className="h-3 w-3" />
            <span>Question sent to client</span>
          </div>
        )}

        <ScreenshotGallery entityType="inbox_item" entityId={item.id} />
      </div>

      <InboxPanelActions
        item={item}
        primaryLabel={primary?.label ?? ''}
        onPrimary={runPrimary}
        onConvertReq={item.type === 'change_request' ? () => convertToReq.mutate({ id: item.id, projectId }) : undefined}
      />
    </div>
  )
}

interface EditableBlockProps {
  label: string
  value: string | null | undefined
  editing: boolean
  draft: string
  onDraftChange: (v: string) => void
  onEdit: () => void
  onSave: () => void
  placeholder: string
  emptyHint: string
  italic?: boolean
  rows: number
}
function EditableBlock({ label, value, editing, draft, onDraftChange, onEdit, onSave, placeholder, emptyHint, italic, rows }: EditableBlockProps) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">{label}</p>
      {editing
        ? (
            <textarea
              autoFocus
              value={draft}
              onChange={e => onDraftChange(e.target.value)}
              onBlur={onSave}
              onKeyDown={e => e.key === 'Escape' && onSave()}
              rows={rows}
              className="w-full resize-none border border-border/60 rounded-md bg-muted/30 p-2.5 text-xs outline-none placeholder:text-muted-foreground/30"
              placeholder={placeholder}
            />
          )
        : (
            <button
              onClick={onEdit}
              className="min-h-[40px] w-full border border-border/30 rounded-md bg-muted/20 p-2.5 text-left text-xs transition-colors hover:bg-muted/40"
            >
              {value
                ? <span className={cn('text-muted-foreground/80', italic && 'italic')}>{italic ? `"${value}"` : value}</span>
                : <span className="text-muted-foreground/30">{emptyHint}</span>}
            </button>
          )}
    </div>
  )
}
