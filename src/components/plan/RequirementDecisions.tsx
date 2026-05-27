import { ChevronDown, ChevronUp, Lightbulb, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useCreateDecision, useDecisions, useDeleteDecision } from '@/hooks/useContent'

interface Props { entityId: string }

export function RequirementDecisions({ entityId }: Props) {
  const { data: decisions = [] } = useDecisions('requirement', entityId)
  const create = useCreateDecision()
  const del = useDeleteDecision()
  const [adding, setAdding] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', rationale: '', alternatives: '' })

  async function handleAdd() {
    if (!form.title.trim())
      return
    await create.mutateAsync({ entityType: 'requirement', entityId, title: form.title.trim(), rationale: form.rationale || undefined, alternatives: form.alternatives || undefined })
    setForm({ title: '', rationale: '', alternatives: '' })
    setAdding(false)
  }

  if (decisions.length === 0 && !adding) {
    return (
      <button onClick={() => setAdding(true)} className="flex items-center gap-1 text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground">
        <Plus className="h-3 w-3" />
        {' '}
        Add decision
      </button>
    )
  }

  return (
    <div className="space-y-2">
      {decisions.map(d => (
        <div key={d.id} className="overflow-hidden border border-border/40 rounded-lg bg-muted/40">
          <div className="flex items-center gap-2 px-3 py-2">
            <Lightbulb className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="flex-1 truncate text-sm font-medium">{d.title}</span>
            <button onClick={() => setExpanded(expanded === d.id ? null : d.id)} className="text-muted-foreground hover:text-foreground">
              {expanded === d.id ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <button onClick={() => del.mutate({ id: d.id, entityType: 'requirement', entityId })} className="text-muted-foreground transition-colors hover:text-destructive">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {expanded === d.id && (d.rationale || d.alternatives) && (
            <div className="border-t border-border/30 px-3 pb-2 pt-2 space-y-1">
              {d.rationale && (
                <p className="text-xs text-muted-foreground">
                  <span className="text-foreground font-medium">Why:</span>
                  {' '}
                  {d.rationale}
                </p>
              )}
              {d.alternatives && (
                <p className="text-xs text-muted-foreground">
                  <span className="text-foreground font-medium">Alternatives:</span>
                  {' '}
                  {d.alternatives}
                </p>
              )}
            </div>
          )}
        </div>
      ))}

      {adding
        ? (
            <div className="border border-border rounded-lg border-dashed p-3 space-y-2">
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Decision title *" className="h-8 text-sm" autoFocus />
              <Textarea value={form.rationale} onChange={e => setForm(f => ({ ...f, rationale: e.target.value }))} placeholder="Why this decision?" className="h-16 resize-none text-sm" />
              <Textarea value={form.alternatives} onChange={e => setForm(f => ({ ...f, alternatives: e.target.value }))} placeholder="Alternatives considered?" className="h-16 resize-none text-sm" />
              <div className="flex gap-2">
                <Button size="sm" className="h-7 text-xs" onClick={handleAdd} disabled={!form.title.trim() || create.isPending}>Add</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setAdding(false)}>Cancel</Button>
              </div>
            </div>
          )
        : (
            <button onClick={() => setAdding(true)} className="flex items-center gap-1 text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground">
              <Plus className="h-3 w-3" />
              {' '}
              Add decision
            </button>
          )}
    </div>
  )
}
