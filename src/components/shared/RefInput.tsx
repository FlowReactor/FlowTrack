import type { Question, WorkItem } from '@shared/types'
import { useLayoutEffect, useReducer, useRef, useState } from 'react'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'

interface Props {
  value: string
  onChange: (v: string) => void
  onBlur?: () => void
  onEnterKey?: () => void
  onEscapeKey?: () => void
  placeholder?: string
  className?: string
  multiline?: boolean
  workItems?: WorkItem[]
  questions?: Question[]
  autoFocus?: boolean
}

export function RefInput({ value, onChange, onBlur, onEnterKey, onEscapeKey, placeholder, className, multiline, workItems = [], questions = [], autoFocus }: Props) {
  const [dropdown, setDropdown] = useState<{ type: 'workItem' | 'question', query: string, start: number } | null>(null)
  const [selectedIdx, setSelectedIdx] = useReducer(replaceReducer<number>, 0)
  const inputRef = useRef<HTMLTextAreaElement & HTMLInputElement>(null)

  const filteredItems = dropdown
    ? dropdown.type === 'workItem'
      ? workItems.filter(t => t.title.toLowerCase().includes(dropdown.query.toLowerCase()) || String(t.seqNum).startsWith(dropdown.query)).slice(0, 8)
      : questions.filter(q => q.text.toLowerCase().includes(dropdown.query.toLowerCase()) || String(q.seqNum).startsWith(dropdown.query)).slice(0, 8)
    : []

  useLayoutEffect(() => {
    setSelectedIdx(0)
  }, [dropdown?.query])

  function handleKeyDown(e: React.KeyboardEvent) {
    if (dropdown) {
      if (e.key === 'Escape') {
        e.preventDefault()
        setDropdown(null)
        return
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIdx(i => Math.min(i + 1, filteredItems.length - 1))
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIdx(i => Math.max(i - 1, 0))
        return
      }
      if ((e.key === 'Enter' || e.key === 'Tab') && filteredItems.length > 0) {
        e.preventDefault()
        insertRef(filteredItems[selectedIdx])
        return
      }
    }
    if (e.key === 'Enter' && (!dropdown || filteredItems.length === 0) && onEnterKey) {
      e.preventDefault()
      setDropdown(null)
      onEnterKey()
    }
    if (e.key === 'Escape' && (!dropdown || filteredItems.length === 0) && onEscapeKey) {
      e.preventDefault()
      setDropdown(null)
      onEscapeKey()
    }
  }

  function insertRef(item: WorkItem | Question) {
    if (!dropdown)
      return
    const isWorkItem = 'type' in item && 'status' in item
    const prefix = isWorkItem ? '#' : '?'
    const ref = `${prefix}${item.seqNum}`
    const newVal = `${value.slice(0, dropdown.start) + prefix + item.seqNum} ${value.slice(dropdown.start + 1 + dropdown.query.length)}`
    onChange(newVal)
    setDropdown(null)
    setTimeout(() => {
      const el = inputRef.current
      if (el) {
        const pos = dropdown.start + ref.length + 1
        el.setSelectionRange(pos, pos)
      }
    }, 0)
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) {
    const val = e.target.value
    onChange(val)
    const cursor = e.target.selectionStart ?? val.length
    const before = val.slice(0, cursor)
    const hashMatch = before.match(/#(\w*)$/)
    const qMatch = before.match(/\?(\w*)$/)
    if (hashMatch && workItems.length > 0) {
      setDropdown({ type: 'workItem', query: hashMatch[1], start: cursor - hashMatch[0].length })
    }
    else if (qMatch && questions.length > 0) {
      setDropdown({ type: 'question', query: qMatch[1], start: cursor - qMatch[0].length })
    }
    else {
      setDropdown(null)
    }
  }

  const sharedProps = {
    ref: inputRef as never,
    value,
    onChange: handleChange,
    onBlur: () => {
      setTimeout(setDropdown, 150, null)
      onBlur?.()
    },
    onKeyDown: handleKeyDown,
    placeholder,
    autoFocus,
    className: cn('w-full bg-transparent outline-none resize-none border-0 focus:outline-none p-0', className),
  }

  return (
    <div className="relative">
      {multiline
        ? <textarea {...sharedProps} rows={1} style={{ minHeight: '1.5rem' }} />
        : <input {...sharedProps} type="text" />}
      {dropdown && filteredItems.length > 0 && (
        <div className="absolute left-0 top-full z-50 mt-1 w-72 overflow-hidden border border-border rounded-lg bg-popover shadow-lg">
          <div className="border-b border-border/40 px-2 py-1 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase">
            {dropdown.type === 'workItem' ? 'Work Items' : 'Questions'}
          </div>
          {filteredItems.map((item, i) => {
            const isWorkItem = 'type' in item && 'status' in item
            return (
              <button
                key={item.id}
                onMouseDown={(e) => {
                  e.preventDefault()
                  insertRef(item)
                }}
                className={cn('flex items-center gap-2 w-full px-3 py-2 text-left text-sm hover:bg-muted/60 transition-colors', i === selectedIdx && 'bg-muted/60')}
              >
                <span className="shrink-0 text-[11px] text-muted-foreground font-mono">
                  {isWorkItem ? `#${item.seqNum}` : `?${item.seqNum}`}
                </span>
                <span className="truncate">{isWorkItem ? (item as WorkItem).title : (item as Question).text}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
