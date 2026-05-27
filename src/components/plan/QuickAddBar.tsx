import { Plus } from 'lucide-react'
import { useRef, useState } from 'react'
import { useCreateRequirement } from '@/hooks/useRequirements'

export function QuickAddBar({ projectId }: { projectId: string }) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const create = useCreateRequirement()

  async function handleSubmit() {
    if (!value.trim())
      return
    await create.mutateAsync({ projectId, title: value.trim() })
    setValue('')
    inputRef.current?.focus()
  }

  return (
    <div className="shrink-0 border-t border-border bg-background/80 px-6 py-3 backdrop-blur-sm">
      <div className={`flex items-center gap-2 border rounded-lg transition-all ${focused ? 'border-primary ring-1 ring-primary/20 bg-card' : 'border-border bg-muted/30'}`}>
        <Plus className="ml-3 h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter')
              handleSubmit()
            if (e.key === 'Escape') {
              setValue('')
              inputRef.current?.blur()
            }
          }}
          placeholder="Add a requirement… (Enter to save)"
          className="flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-muted-foreground/50"
          disabled={create.isPending}
        />
        {value && (
          <span className="mr-3 shrink-0 text-[10px] text-muted-foreground/50">↵ Enter</span>
        )}
      </div>
    </div>
  )
}
