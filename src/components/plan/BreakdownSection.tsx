import type { Question, WorkItem } from '@shared/types'
import { Check, ListPlus, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { RefText } from '@/components/shared/RefChip'
import { RefInput } from '@/components/shared/RefInput'
import {
  useBreakdownItems,
  useCheckBreakdownItem,
  useCreateBreakdownItem,
  useDeleteBreakdownItem,
  usePromoteBreakdownItem,
  useUpdateBreakdownItem,
} from '@/hooks/useBreakdownItems'
import { cn } from '@/lib/utils'

interface Props { requirementId: string, projectId: string, workItems: WorkItem[], questions: Question[] }

export function BreakdownSection({ requirementId, projectId, workItems, questions }: Props) {
  const { data: items = [] } = useBreakdownItems(requirementId)
  const create = useCreateBreakdownItem()
  const check = useCheckBreakdownItem()
  const update = useUpdateBreakdownItem()
  const promote = usePromoteBreakdownItem()
  const del = useDeleteBreakdownItem()
  const [adding, setAdding] = useState(false)
  const [newText, setNewText] = useState('')
  const [addKey, setAddKey] = useState(0)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const suppressBlurRef = useRef(false)

  async function handleAdd() {
    const text = newText.trim()
    if (!text) {
      setAdding(false)
      return
    }
    await create.mutateAsync({ requirementId, text })
    suppressBlurRef.current = true
    setNewText('')
    setAddKey(k => k + 1)
    setTimeout(() => {
      suppressBlurRef.current = false
    }, 0)
  }

  function handleCancel() {
    suppressBlurRef.current = true
    setNewText('')
    setAdding(false)
  }

  function handleBlur() {
    if (suppressBlurRef.current) {
      suppressBlurRef.current = false
      return
    }
    handleAdd()
  }

  function startEdit(id: string, text: string) {
    setEditingId(id)
    setEditText(text)
  }
  function saveEdit(id: string) {
    if (editText.trim())
      update.mutate({ id, text: editText.trim() })
    setEditingId(null)
  }

  return (
    <div className="space-y-1">
      {items.map(item => (
        <div key={item.id} className="group flex items-start gap-2">
          <button
            onClick={() => check.mutate({ id: item.id, isChecked: !item.isChecked, requirementId })}
            className={cn(
              'mt-0.5 shrink-0 w-4 h-4 rounded border transition-colors flex items-center justify-center',
              item.isChecked
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : 'border-border/60 hover:border-primary/50',
            )}
          >
            {item.isChecked && <Check className="h-2.5 w-2.5" />}
          </button>

          <div className="min-w-0 flex-1">
            {editingId === item.id
              ? (
                  <RefInput
                    value={editText}
                    onChange={setEditText}
                    onBlur={() => saveEdit(item.id)}
                    workItems={workItems}
                    questions={questions}
                    autoFocus
                    className="text-sm"
                  />
                )
              : (
                  <span
                    onDoubleClick={() => startEdit(item.id, item.text)}
                    className={cn('text-sm cursor-text block', item.isChecked && 'line-through text-muted-foreground/50')}
                  >
                    <RefText text={item.text} workItems={workItems} questions={questions} />
                  </span>
                )}
          </div>

          <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            {!item.promotedWorkItemId && (
              <button
                onClick={() => promote.mutate({ id: item.id, projectId, requirementId })}
                title="Promote to work item"
                className="text-muted-foreground transition-colors hover:text-primary"
              >
                <ListPlus className="h-4 w-4" />
              </button>
            )}
            {item.promotedWorkItemId && (
              <span title={`Work item #${workItems.find(t => t.id === item.promotedWorkItemId)?.seqNum ?? '?'}`} className="text-xs text-primary/70 font-semibold font-mono">
                #
                {workItems.find(t => t.id === item.promotedWorkItemId)?.seqNum}
              </span>
            )}
            <button
              onClick={() => del.mutate({ id: item.id, requirementId })}
              title="Delete"
              className="text-muted-foreground transition-colors hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      ))}

      {adding
        ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 shrink-0 border border-border/40 rounded" />
              <RefInput
                key={addKey}
                value={newText}
                onChange={setNewText}
                onBlur={handleBlur}
                onEnterKey={handleAdd}
                onEscapeKey={handleCancel}
                placeholder="Breakdown item…"
                workItems={workItems}
                questions={questions}
                autoFocus
                className="flex-1 text-sm"
              />
            </div>
          )
        : (
            <button
              onClick={() => setAdding(true)}
              className="flex items-center gap-1 text-xs text-muted-foreground/40 transition-colors hover:text-muted-foreground"
            >
              <Plus className="h-3 w-3" />
              {' '}
              Add item
            </button>
          )}
    </div>
  )
}
