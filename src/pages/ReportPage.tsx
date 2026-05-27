import type { InboxItem, Question, WorkItem } from '@shared/types'
import { Check, Copy, FileText, Save, Send } from 'lucide-react'
import { useLayoutEffect, useMemo, useReducer, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useClientUpdates, useCreateClientUpdate, useMarkClientUpdateSent } from '@/hooks/useClientUpdates'
import { useInbox } from '@/hooks/useInbox'
import { useQuestions } from '@/hooks/useQuestions'
import { useWorkItemsByProject } from '@/hooks/useWorkItems'
import { replaceReducer } from '@/lib/reducers'

function generateReport(data: {
  doneItems: WorkItem[]
  fixedBugs: WorkItem[]
  inProgressItems: WorkItem[]
  clientQuestions: Question[]
  deferredItems: InboxItem[]
  todoItems: WorkItem[]
}): string {
  const lines: string[] = []

  if (data.doneItems.length > 0) {
    lines.push('## Completed')
    data.doneItems.forEach(t => lines.push(`- ${t.title}`))
    lines.push('')
  }
  if (data.fixedBugs.length > 0) {
    lines.push('## Bugs Fixed')
    data.fixedBugs.forEach(b => lines.push(`- ${b.title}`))
    lines.push('')
  }
  if (data.inProgressItems.length > 0) {
    lines.push('## In Progress')
    data.inProgressItems.forEach(t => lines.push(`- ${t.title}`))
    lines.push('')
  }
  if (data.clientQuestions.length > 0) {
    lines.push('## Waiting on You')
    data.clientQuestions.forEach(q => lines.push(`- ${q.text}`))
    lines.push('')
  }
  if (data.deferredItems.length > 0) {
    lines.push('## Deferred')
    data.deferredItems.forEach(i => lines.push(`- ${i.title}`))
    lines.push('')
  }
  if (data.todoItems.length > 0) {
    lines.push('## Next Up')
    data.todoItems.slice(0, 5).forEach(t => lines.push(`- ${t.title}`))
    lines.push('')
  }

  return lines.join('\n').trim()
}

export function ReportPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const { data: workItems = [] } = useWorkItemsByProject(projectId)
  const { data: questions = [] } = useQuestions(projectId)
  const { data: inboxItems = [] } = useInbox(projectId)
  const { data: updates = [] } = useClientUpdates(projectId)
  const create = useCreateClientUpdate()
  const markSent = useMarkClientUpdateSent()

  const [body, setBody] = useReducer(replaceReducer<string>, '')
  const [copied, setCopied] = useState(false)
  const [savedId, setSavedId] = useReducer(replaceReducer<string | null>, null)

  const reportData = useMemo(() => ({
    doneItems: workItems.filter(t => t.status === 'done'),
    fixedBugs: workItems.filter(t => t.type === 'bug' && t.status === 'done'),
    inProgressItems: workItems.filter(t => t.status === 'in_progress'),
    clientQuestions: questions.filter(q => q.questionType === 'client' && !q.answeredAt),
    deferredItems: inboxItems.filter(i => i.status === 'deferred'),
    todoItems: workItems.filter(t => t.status === 'todo'),
  }), [inboxItems, questions, workItems])

  useLayoutEffect(() => {
    setBody(generateReport(reportData))
    setSavedId(null)
  }, [reportData])

  if (!projectId)
    return null

  const sentUpdates = updates.filter(u => u.sentAt).sort((a, b) => (b.sentAt ?? 0) - (a.sentAt ?? 0))
  const lastSent = sentUpdates[0]

  function handleCopy() {
    navigator.clipboard.writeText(body)
    setCopied(true)
    setTimeout(setCopied, 2000, false)
  }

  function handleSaveDraft() {
    create.mutate(
      { projectId: projectId!, title: `Update ${new Date().toLocaleDateString()}`, body },
      { onSuccess: u => setSavedId(u.id) },
    )
  }

  function handleMarkSent() {
    if (!savedId)
      return
    markSent.mutate({ id: savedId, projectId: projectId! })
    setSavedId(null)
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-amber-500" />
            <div>
              <h1 className="text-sm font-semibold">Client Update</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {lastSent
                  ? `Last sent ${new Date(lastSent.sentAt! * 1000).toLocaleDateString()}`
                  : 'No updates sent yet'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleCopy}>
              {copied
                ? (
                    <>
                      <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-400" />
                      Copied!
                    </>
                  )
                : (
                    <>
                      <Copy className="mr-1.5 h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
            </Button>
            <Button size="sm" variant="outline" onClick={handleSaveDraft} disabled={create.isPending}>
              <Save className="mr-1.5 h-3.5 w-3.5" />
              Save draft
            </Button>
            {savedId && (
              <Button size="sm" onClick={handleMarkSent} disabled={markSent.isPending}>
                <Send className="mr-1.5 h-3.5 w-3.5" />
                Mark sent
              </Button>
            )}
          </div>
        </div>

        <div className="border border-border/60 rounded-xl bg-card">
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={20}
            className="w-full resize-none bg-transparent p-5 text-sm text-muted-foreground leading-relaxed font-mono outline-none"
            placeholder="No data to generate a report yet. Add work items or questions to populate sections."
          />
        </div>

        {sentUpdates.length > 0 && (
          <section className="space-y-2">
            <h2 className="text-xs text-muted-foreground font-semibold tracking-wider uppercase">Previous updates</h2>
            <div className="border border-border/60 rounded-xl bg-card divide-y divide-border/40">
              {sentUpdates.slice(0, 5).map(u => (
                <div key={u.id} className="flex items-start justify-between gap-4 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{u.title}</p>
                    <p className="line-clamp-1 mt-0.5 text-xs text-muted-foreground/60">{u.body.split('\n')[0]}</p>
                  </div>
                  <span className="mt-0.5 shrink-0 text-[10px] text-muted-foreground/50">
                    {new Date(u.sentAt! * 1000).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  )
}
