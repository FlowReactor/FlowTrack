import type { InboxItemStatus } from '@shared/types'
import { Inbox } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { InboxItemRow } from '@/components/inbox/InboxItemRow'
import { InboxPanel } from '@/components/inbox/InboxPanel'
import { InboxQuickAdd } from '@/components/inbox/InboxQuickAdd'
import { useInbox } from '@/hooks/useInbox'
import { cn } from '@/lib/utils'

type FilterTab = 'active' | 'waiting' | 'deferred' | 'done'

const FILTER_TABS: { id: FilterTab, label: string, statuses: InboxItemStatus[] }[] = [
  { id: 'active', label: 'Active', statuses: ['new', 'triaging', 'accepted'] },
  { id: 'waiting', label: 'Waiting', statuses: ['waiting_on_client'] },
  { id: 'deferred', label: 'Deferred', statuses: ['deferred'] },
  { id: 'done', label: 'Done', statuses: ['converted', 'closed'] },
]

export function InboxPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { data: items = [] } = useInbox(projectId)
  const [filter, setFilter] = useState<FilterTab>('active')
  const [adding, setAdding] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (!projectId)
    return null

  const activeTab = FILTER_TABS.find(t => t.id === filter)!
  const visible = items.filter(i => activeTab.statuses.includes(i.status as InboxItemStatus))
  const newCount = items.filter(i => i.status === 'new').length
  const waitingCount = items.filter(i => i.status === 'waiting_on_client').length
  const selectedItem = items.find(i => i.id === selectedId) ?? null

  function handleSelect(id: string) {
    setSelectedId(prev => (prev === id ? null : id))
  }

  return (
    <div className="h-full flex overflow-hidden">
      {/* List column */}
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-6 space-y-4">

          <div className="flex items-center gap-2">
            <Inbox className="h-4 w-4 text-sky-400" />
            <h1 className="text-sm font-semibold">Client Inbox</h1>
            {newCount > 0 && (
              <span className="rounded-full bg-sky-500/10 px-1.5 py-0.5 text-[10px] text-sky-400 font-semibold">
                {newCount}
                {' '}
                new
              </span>
            )}
            {waitingCount > 0 && (
              <span className="rounded-full bg-orange-500/10 px-1.5 py-0.5 text-[10px] text-orange-400 font-semibold">
                {waitingCount}
                {' '}
                waiting
              </span>
            )}
            <button
              onClick={() => setAdding(true)}
              className="ml-auto text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              + Add
            </button>
          </div>

          <div className="flex items-center gap-1">
            {FILTER_TABS.map((tab) => {
              const count = items.filter(i => tab.statuses.includes(i.status as InboxItemStatus)).length
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={cn('px-3 py-1 text-xs rounded-md transition-colors', filter === tab.id ? 'bg-primary/15 text-primary font-medium' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className="ml-1 text-[10px] opacity-60">
                      (
                      {count}
                      )
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {adding && <InboxQuickAdd projectId={projectId} onDone={() => setAdding(false)} />}

          {visible.length === 0 && !adding && (
            <div className="select-none py-16 text-center text-sm text-muted-foreground/40">
              {filter === 'active' ? 'Nothing in active triage — you\'re on top of it.' : `No ${filter} items.`}
            </div>
          )}

          <div className="space-y-2">
            {visible.map(item => (
              <InboxItemRow
                key={item.id}
                item={item}
                projectId={projectId}
                selected={selectedId === item.id}
                onSelect={() => handleSelect(item.id)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {selectedItem && (
        <InboxPanel item={selectedItem} projectId={projectId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  )
}
