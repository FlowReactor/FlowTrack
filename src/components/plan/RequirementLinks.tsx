import { ExternalLink, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCreateLink, useDeleteLink, useLinks } from '@/hooks/useContent'

interface Props { entityId: string }

export function RequirementLinks({ entityId }: Props) {
  const { data: links = [] } = useLinks('requirement', entityId)
  const create = useCreateLink()
  const del = useDeleteLink()
  const [adding, setAdding] = useState(false)
  const [label, setLabel] = useState('')
  const [url, setUrl] = useState('')

  async function handleAdd() {
    if (!label.trim() || !url.trim())
      return
    await create.mutateAsync({ entityType: 'requirement', entityId, label: label.trim(), url: url.trim() })
    setLabel('')
    setUrl('')
    setAdding(false)
  }

  if (links.length === 0 && !adding) {
    return (
      <button onClick={() => setAdding(true)} className="flex items-center gap-1 text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground">
        <Plus className="h-3 w-3" />
        {' '}
        Add link
      </button>
    )
  }

  return (
    <div className="space-y-1.5">
      {links.map(link => (
        <div key={link.id} className="group/link flex items-center gap-2 rounded-md px-2 py-1 -mx-2 hover:bg-muted/50">
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <button
            onClick={() => window.api['links:openExternal'](link.url)}
            className="flex-1 truncate text-left text-sm text-primary hover:underline"
          >
            {link.label}
          </button>
          <button
            onClick={() => del.mutate({ id: link.id, entityType: 'requirement', entityId })}
            className="text-muted-foreground opacity-0 transition-all hover:text-destructive group-hover/link:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}

      {adding
        ? (
            <div className="mt-2 flex items-center gap-1.5">
              <Input value={label} onChange={e => setLabel(e.target.value)} placeholder="Label" className="h-7 flex-[2] text-xs" autoFocus />
              <Input
                value={url}
                onChange={e => setUrl(e.target.value)}
                placeholder="https://…"
                className="h-7 flex-[3] text-xs"
                onKeyDown={(e) => {
                  if (e.key === 'Enter')
                    handleAdd()
                  if (e.key === 'Escape')
                    setAdding(false)
                }}
              />
              <Button size="sm" className="h-7 px-2 text-xs" onClick={handleAdd} disabled={!label.trim() || !url.trim()}>Add</Button>
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setAdding(false)}>✕</Button>
            </div>
          )
        : (
            <button onClick={() => setAdding(true)} className="flex items-center gap-1 text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground">
              <Plus className="h-3 w-3" />
              {' '}
              Add link
            </button>
          )}
    </div>
  )
}
