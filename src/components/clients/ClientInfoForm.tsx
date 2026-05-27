import type { Client } from '@shared/types'
import { Check, Pencil } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useUpdateClient } from '@/hooks/useClients'

const COLOR_PRESETS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6']

export function ClientInfoForm({ client, accent }: { client: Client, accent: string }) {
  const update = useUpdateClient()
  const [name, setName] = useState(client.name)
  const [website, setWebsite] = useState(client.website ?? '')
  const [notes, setNotes] = useState(client.notes ?? '')
  const [color, setColor] = useState(client.color ?? accent)
  const [editingName, setEditingName] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)

  function save(patch: Partial<{ name: string, website: string, notes: string, color: string }>) {
    update.mutate({ id: client.id, ...patch })
  }

  function commitName() {
    setEditingName(false)
    if (name.trim() && name.trim() !== client.name)
      save({ name: name.trim() })
    else setName(client.name)
  }

  function handleColorChange(c: string) {
    setColor(c)
    save({ color: c })
  }

  return (
    <div className="space-y-5">
      {/* Name */}
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 flex shrink-0 items-center justify-center rounded-xl text-xl text-white font-bold shadow-sm" style={{ backgroundColor: color }}>
          {name[0]?.toUpperCase() ?? '?'}
        </div>

        {editingName
          ? (
              <div className="flex flex-1 items-center gap-2">
                <Input
                  ref={nameRef}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onBlur={commitName}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter')
                      commitName()
                    if (e.key === 'Escape') {
                      setName(client.name)
                      setEditingName(false)
                    }
                  }}
                  className="h-auto border-0 border-b rounded-none bg-transparent px-0 py-1 text-2xl font-bold focus-visible:ring-0"
                  autoFocus
                />
                <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={commitName}>
                  <Check className="h-3.5 w-3.5" />
                </Button>
              </div>
            )
          : (
              <button
                onClick={() => setEditingName(true)}
                className="group flex items-center gap-2 text-left"
              >
                <h1 className="text-2xl font-bold">{name}</h1>
                <Pencil className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            )}
      </div>

      {/* Color */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-14 text-xs text-muted-foreground">Color</span>
        <div className="flex items-center gap-1.5">
          {COLOR_PRESETS.map(c => (
            <button
              key={c}
              onClick={() => handleColorChange(c)}
              className="h-5 w-5 rounded-full transition-transform hover:scale-110"
              style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={e => handleColorChange(e.target.value)}
            className="h-5 w-5 cursor-pointer overflow-hidden border-0 rounded-full bg-transparent p-0"
          />
        </div>
      </div>

      {/* Website */}
      <div className="flex items-center gap-2">
        <span className="w-14 shrink-0 text-xs text-muted-foreground">Website</span>
        <Input
          value={website}
          onChange={e => setWebsite(e.target.value)}
          onBlur={() => save({ website: website.trim() || undefined })}
          placeholder="https://acme.com"
          className="h-8 text-sm"
        />
      </div>

      {/* Notes */}
      <div className="flex items-start gap-2">
        <span className="mt-2 w-14 shrink-0 text-xs text-muted-foreground">Notes</span>
        <Textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          onBlur={() => save({ notes: notes.trim() || undefined })}
          placeholder="Any notes about this client…"
          className="resize-none text-sm"
          rows={3}
        />
      </div>
    </div>
  )
}
