import type { LabelDefinition } from '@shared/types'
import { Check, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useCreateLabel, useDeleteLabel, useLabels, useUpdateLabel } from '@/hooks/useLabels'

const PRESET_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#0ea5e9', '#64748b']

function LabelRow({ label }: { label: LabelDefinition }) {
  const [editingName, setEditingName] = useState(false)
  const [name, setName] = useState(label.name)
  const update = useUpdateLabel()
  const deleteLabel = useDeleteLabel()

  function saveName() {
    const t = name.trim()
    if (t && t !== label.name)
      update.mutate({ id: label.id, name: t })
    else setName(label.name)
    setEditingName(false)
  }

  return (
    <div className="group flex items-center gap-3 py-2">
      <input
        type="color"
        value={label.color}
        onChange={e => update.mutate({ id: label.id, color: e.target.value })}
        className="h-6 w-6 cursor-pointer border-0 rounded bg-transparent p-0"
        title="Change color"
      />
      <div
        className="border rounded-full px-2.5 py-0.5 text-xs font-medium"
        style={{ backgroundColor: `${label.color}20`, color: label.color, borderColor: `${label.color}40` }}
      >
        {label.name}
      </div>
      {editingName
        ? (
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onBlur={saveName}
              onKeyDown={(e) => {
                if (e.key === 'Enter')
                  saveName()
                if (e.key === 'Escape') {
                  setName(label.name)
                  setEditingName(false)
                }
              }}
              className="flex-1 border border-primary/30 rounded bg-muted/50 px-2 py-0.5 text-sm outline-none"
            />
          )
        : (
            <button onDoubleClick={() => setEditingName(true)} className="flex-1 text-left text-sm text-muted-foreground hover:text-foreground">
              {label.name}
            </button>
          )}
      <span className="text-[10px] text-muted-foreground/40">{label.scope}</span>
      <button
        onClick={() => deleteLabel.mutate(label.id)}
        className="p-1 text-muted-foreground opacity-0 transition-all hover:text-destructive group-hover:opacity-100"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function LabelEditor() {
  const { data: labels = [] } = useLabels()
  const createLabel = useCreateLabel()
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#6366f1')
  const [newScope, setNewScope] = useState('global')

  function handleCreate() {
    const name = newName.trim()
    if (!name) {
      setAdding(false)
      return
    }
    createLabel.mutate({ name, color: newColor, scope: newScope }, {
      onSuccess: () => {
        setNewName('')
        setAdding(false)
      },
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Labels</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Apply labels to tasks, bugs, and requirements</p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
          {' '}
          New label
        </button>
      </div>

      {adding && (
        <div className="border border-primary/20 rounded-lg bg-card p-4 space-y-3">
          <div className="flex items-center gap-3">
            <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} className="h-6 w-6 cursor-pointer border-0 rounded bg-transparent p-0" />
            <div className="flex flex-wrap gap-1">
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setNewColor(c)} className="relative h-5 w-5 rounded-full transition-transform hover:scale-110" style={{ backgroundColor: c }}>
                  {newColor === c && <Check className="absolute inset-0 m-auto h-3 w-3 text-white" />}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter')
                  handleCreate()
                if (e.key === 'Escape') {
                  setAdding(false)
                  setNewName('')
                }
              }}
              placeholder="Label name…"
              className="flex-1 border border-border/40 rounded bg-muted/50 px-3 py-1.5 text-sm outline-none"
            />
            <select value={newScope} onChange={e => setNewScope(e.target.value)} className="border border-border/40 rounded bg-muted px-2 py-1.5 text-xs outline-none">
              <option value="global">Global</option>
              <option value="task">Task</option>
              <option value="bug">Bug</option>
              <option value="requirement">Requirement</option>
            </select>
            <button onClick={handleCreate} className="rounded bg-primary px-3 py-1.5 text-xs text-primary-foreground transition-colors hover:bg-primary/90">
              Add
            </button>
          </div>
          {newName && (
            <div className="inline-flex border rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ backgroundColor: `${newColor}20`, color: newColor, borderColor: `${newColor}40` }}>
              {newName}
            </div>
          )}
        </div>
      )}

      {labels.length === 0 && !adding
        ? (
            <p className="py-4 text-sm text-muted-foreground/50">No labels yet.</p>
          )
        : (
            <div className="divide-y divide-border/40">
              {labels.map(l => <LabelRow key={l.id} label={l} />)}
            </div>
          )}
    </div>
  )
}
