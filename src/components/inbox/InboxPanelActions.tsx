import type { InboxItem } from '@shared/types'
import { useUpdateInboxItem } from '@/hooks/useInbox'
import { cn } from '@/lib/utils'

interface Props {
  item: InboxItem
  primaryLabel: string
  onPrimary: () => void
  onConvertReq?: () => void
}

export function InboxPanelActions({ item, primaryLabel, onPrimary, onConvertReq }: Props) {
  const update = useUpdateInboxItem()
  const isDone = item.status === 'converted' || item.status === 'closed'
  if (isDone)
    return null

  // Parked waiting for client: simpler path back to triage or close
  if (item.status === 'waiting_on_client') {
    return (
      <div className="shrink-0 border-t border-border/40 px-4 py-3 space-y-2">
        <button
          onClick={() => update.mutate({ id: item.id, status: 'triaging' })}
          className="w-full rounded-lg bg-primary/15 py-2 text-sm text-primary font-medium transition-colors hover:bg-primary/25"
        >
          Client answered — resume triage
        </button>
        <ActionBtn
          label="Close — no response"
          danger
          onClick={() => update.mutate({ id: item.id, status: 'closed' })}
        />
      </div>
    )
  }

  return (
    <div className="shrink-0 border-t border-border/40 px-4 py-3 space-y-2">
      {primaryLabel && (
        <button
          onClick={onPrimary}
          className="w-full rounded-lg bg-primary/15 py-2 text-sm text-primary font-medium transition-colors hover:bg-primary/25"
        >
          {primaryLabel}
        </button>
      )}
      {onConvertReq && (
        <button
          onClick={onConvertReq}
          className="w-full border border-border/40 rounded-lg py-1.5 text-xs text-muted-foreground transition-colors hover:border-border/70 hover:text-foreground"
        >
          → Requirement instead
        </button>
      )}
      <div className="flex gap-2">
        {item.status === 'deferred'
          ? <ActionBtn label="Resume" onClick={() => update.mutate({ id: item.id, status: 'triaging' })} />
          : <ActionBtn label="Defer" onClick={() => update.mutate({ id: item.id, status: 'deferred' })} />}
        <ActionBtn label="Close" danger onClick={() => update.mutate({ id: item.id, status: 'closed' })} />
      </div>
    </div>
  )
}

function ActionBtn({ label, onClick, danger }: { label: string, onClick: () => void, danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn('flex-1 text-xs rounded-md py-1.5 border transition-colors', danger
        ? 'text-rose-400/60 hover:text-rose-400 border-rose-500/20 hover:border-rose-500/40'
        : 'text-muted-foreground hover:text-foreground border-border/40 hover:border-border/70')}
    >
      {label}
    </button>
  )
}
