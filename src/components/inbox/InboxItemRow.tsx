import type { InboxItem } from '@shared/types'
import { MoreHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useAskQuestion, useConvertToRequirement, useConvertToWorkItem, useUpdateInboxItem } from '@/hooks/useInbox'
import { cn } from '@/lib/utils'

const TYPE_LABEL: Record<string, string> = {
  change_request: 'Change',
  bug_report: 'Bug',
  question: 'Question',
  clarification: 'Clarify',
  new_idea: 'Idea',
  approval_note: 'Approval',
}
const TYPE_COLOR: Record<string, string> = {
  change_request: 'text-violet-400 bg-violet-500/10',
  bug_report: 'text-rose-400 bg-rose-500/10',
  question: 'text-amber-400 bg-amber-500/10',
  clarification: 'text-sky-400 bg-sky-500/10',
  new_idea: 'text-emerald-400 bg-emerald-500/10',
  approval_note: 'text-blue-400 bg-blue-500/10',
}
const STATUS_DOT: Record<string, string> = {
  new: 'bg-sky-400',
  triaging: 'bg-amber-400',
  accepted: 'bg-violet-400',
  waiting_on_client: 'bg-orange-400',
  deferred: 'bg-muted-foreground/30',
  converted: 'bg-emerald-400',
  closed: 'bg-muted-foreground/20',
}
// Suggested primary action label by type
const PRIMARY_LABEL: Record<string, string> = {
  bug_report: 'Create bug',
  change_request: 'Create work item',
  question: 'Ask client',
  clarification: 'Ask client',
  new_idea: '→ Req',
  approval_note: 'Close',
}

interface Props { item: InboxItem, projectId: string, selected?: boolean, onSelect: () => void }

export function InboxItemRow({ item, projectId, selected, onSelect }: Props) {
  const [overflowOpen, setOverflowOpen] = useState(false)
  const update = useUpdateInboxItem()
  const convertToReq = useConvertToRequirement()
  const convertToWork = useConvertToWorkItem()
  const askQ = useAskQuestion()

  const isDone = item.status === 'converted' || item.status === 'closed'

  function runPrimary() {
    if (item.type === 'bug_report' || item.type === 'change_request')
      convertToWork.mutate({ id: item.id, projectId })
    else if (item.type === 'new_idea')
      convertToReq.mutate({ id: item.id, projectId })
    else if (item.type === 'question' || item.type === 'clarification')
      askQ.mutate({ id: item.id, projectId })
    else if (item.type === 'approval_note')
      update.mutate({ id: item.id, status: 'closed' })
  }

  return (
    <div
      onClick={onSelect}
      className={cn('rounded-xl border bg-card cursor-pointer transition-colors group', selected ? 'border-primary/40 bg-primary/5' : isDone ? 'border-border/30 opacity-60' : 'border-border/60 hover:border-border',
      )}
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', STATUS_DOT[item.status] ?? 'bg-muted-foreground/30')} />
        <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0', TYPE_COLOR[item.type])}>
          {TYPE_LABEL[item.type] ?? item.type}
        </span>
        <p className="min-w-0 flex-1 truncate text-sm">{item.title}</p>
        {item.source && (
          <span className="max-w-[80px] shrink-0 truncate text-[11px] text-muted-foreground/40">{item.source}</span>
        )}
        {!isDone && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              runPrimary()
            }}
            className={cn(
              'text-[10px] font-semibold px-2 py-1 rounded border border-primary/30 text-primary hover:bg-primary/10 transition-all whitespace-nowrap shrink-0',
              selected || item.status === 'new' ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
            )}
          >
            {PRIMARY_LABEL[item.type]}
          </button>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation()
            setOverflowOpen(!overflowOpen)
          }}
          className="shrink-0 rounded p-1 text-muted-foreground/30 transition-colors hover:text-muted-foreground"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </button>
      </div>

      {overflowOpen && !isDone && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/30 bg-muted/10 px-4 py-2">
          {item.type === 'change_request' && (
            <OverflowBtn
              label="→ Req"
              onClick={() => {
                convertToReq.mutate({ id: item.id, projectId })
                setOverflowOpen(false)
              }}
            />
          )}
          {(item.type === 'bug_report' || item.type === 'new_idea') && (
            <OverflowBtn
              label="→ Work item"
              onClick={() => {
                convertToWork.mutate({ id: item.id, projectId })
                setOverflowOpen(false)
              }}
            />
          )}
          {item.type !== 'question' && item.type !== 'clarification' && (
            <OverflowBtn
              label="? Ask"
              onClick={() => {
                askQ.mutate({ id: item.id, projectId })
                setOverflowOpen(false)
              }}
            />
          )}
          {item.status === 'deferred'
            ? (
                <OverflowBtn
                  label="Resume"
                  onClick={() => {
                    update.mutate({ id: item.id, status: 'triaging' })
                    setOverflowOpen(false)
                  }}
                />
              )
            : (
                <OverflowBtn
                  label="Defer"
                  onClick={() => {
                    update.mutate({ id: item.id, status: 'deferred' })
                    setOverflowOpen(false)
                  }}
                />
              )}
          <OverflowBtn
            label="Close"
            danger
            onClick={() => {
              update.mutate({ id: item.id, status: 'closed' })
              setOverflowOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}

function OverflowBtn({ label, onClick, danger }: { label: string, onClick: () => void, danger?: boolean }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      className={cn('text-[10px] px-2 py-0.5 rounded border transition-colors', danger
        ? 'border-rose-500/30 text-rose-400/70 hover:text-rose-400 hover:border-rose-500/50'
        : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-border')}
    >
      {label}
    </button>
  )
}
