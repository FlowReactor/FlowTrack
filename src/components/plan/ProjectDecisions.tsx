import { ChevronDown, ChevronUp, Lightbulb, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useCreateDecision, useDecisions, useDeleteDecision } from '@/hooks/useContent'

interface Props { projectId: string }

export function ProjectDecisions({ projectId }: Props) {
  const { data: decisions = [] } = useDecisions('project', projectId)
  const create = useCreateDecision()
  const del = useDeleteDecision()

  const [adding, setAdding] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState({ title: '', rationale: '', alternatives: '' })

  async function handleAdd() {
    if (!form.title.trim())
      return
    await create.mutateAsync({ entityType: 'project', entityId: projectId, title: form.title.trim(), rationale: form.rationale || undefined, alternatives: form.alternatives || undefined })
    setForm({ title: '', rationale: '', alternatives: '' })
    setAdding(false)
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-6 space-y-3">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold">Decisions</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Architecture and technology choices for this project</p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 border border-border/60 rounded-lg px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
          {' '}
          New decision
        </button>
      </div>

      {adding && (
        <div className="border border-border rounded-xl border-dashed p-4 space-y-2">
          <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Decision (e.g. Use Vite for build)" className="h-8 text-sm" autoFocus />
          <Textarea value={form.rationale} onChange={e => setForm(f => ({ ...f, rationale: e.target.value }))} placeholder="Why this decision?" className="h-16 resize-none text-sm" />
          <Textarea value={form.alternatives} onChange={e => setForm(f => ({ ...f, alternatives: e.target.value }))} placeholder="Alternatives considered?" className="h-14 resize-none text-sm" />
          <div className="flex gap-2">
            <Button size="sm" className="h-7 text-xs" onClick={handleAdd} disabled={!form.title.trim() || create.isPending}>Add</Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setAdding(false)}>Cancel</Button>
          </div>
        </div>
      )}

      {decisions.length === 0 && !adding && (
        <div className="py-16 text-center text-sm text-muted-foreground/40">No decisions recorded yet</div>
      )}

      {decisions.map(d => (
        <div key={d.id} className="group overflow-hidden border border-border/60 rounded-xl bg-card">
          <div className="flex items-center gap-2 px-4 py-3">
            <Lightbulb className="h-4 w-4 shrink-0 text-amber-400" />
            <span className="flex-1 text-sm font-medium">{d.title}</span>
            <button onClick={() => setExpanded(expanded === d.id ? null : d.id)} className="text-muted-foreground hover:text-foreground">
              {expanded === d.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            <button onClick={() => del.mutate({ id: d.id, entityType: 'project', entityId: projectId })} className="text-muted-foreground opacity-0 transition-all hover:text-destructive group-hover:opacity-100">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          {expanded === d.id && (d.rationale || d.alternatives) && (
            <div className="border-t border-border/30 bg-muted/10 px-4 py-3 space-y-1.5">
              {d.rationale && (
                <p className="text-sm text-muted-foreground">
                  <span className="text-foreground font-medium">Why:</span>
                  {' '}
                  {d.rationale}
                </p>
              )}
              {d.alternatives && (
                <p className="text-sm text-muted-foreground">
                  <span className="text-foreground font-medium">Alternatives:</span>
                  {' '}
                  {d.alternatives}
                </p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
