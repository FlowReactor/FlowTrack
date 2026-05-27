import type { InboxItemType } from '@shared/types'
import { X } from 'lucide-react'
import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateInboxItem } from '@/hooks/useInbox'
import { useMilestones } from '@/hooks/useMilestones'

interface Props { projectId: string, onDone: () => void }

export function InboxQuickAdd({ projectId, onDone }: Props) {
  const [type, setType] = useState<InboxItemType>('change_request')
  const [rawWording, setRawWording] = useState('')
  const [title, setTitle] = useState('')
  const [source, setSource] = useState('')
  const [milestoneId, setMilestoneId] = useState<string | undefined>()
  const { data: milestones = [] } = useMilestones(projectId)
  const create = useCreateInboxItem()

  const activeMilestones = milestones.filter(m => !m.completedAt)

  function handleSubmit() {
    // Title defaults to first line of raw wording if left blank
    const resolvedTitle = title.trim() || rawWording.trim().split('\n')[0].slice(0, 100)
    if (!resolvedTitle)
      return
    create.mutate({
      projectId,
      type,
      title: resolvedTitle,
      rawClientWording: rawWording.trim() || undefined,
      source: source.trim() || undefined,
      milestoneId: milestoneId || undefined,
    }, { onSuccess: onDone })
  }

  return (
    <div className="border border-sky-500/30 rounded-xl bg-card px-4 py-3 space-y-3">
      <div className="flex items-center gap-2">
        <Select value={type} onValueChange={v => setType(v as InboxItemType)}>
          <SelectTrigger className="h-7 w-auto gap-1.5 border-border/60 bg-muted/50 px-2.5 text-xs focus:ring-0 focus:ring-offset-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="change_request">Change request</SelectItem>
            <SelectItem value="bug_report">Bug report</SelectItem>
            <SelectItem value="question">Question</SelectItem>
            <SelectItem value="clarification">Clarification</SelectItem>
            <SelectItem value="new_idea">New idea</SelectItem>
            <SelectItem value="approval_note">Approval note</SelectItem>
          </SelectContent>
        </Select>
        <button onClick={onDone} className="ml-auto rounded p-1 text-muted-foreground/50 hover:text-muted-foreground">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <textarea
        autoFocus
        value={rawWording}
        onChange={e => setRawWording(e.target.value)}
        rows={3}
        placeholder="Paste the client's exact message here…"
        className="w-full resize-none border border-border/30 rounded-md bg-transparent p-2.5 text-xs text-muted-foreground/90 outline-none transition-colors focus:border-sky-500/40 placeholder:text-muted-foreground/30"
      />

      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter')
            handleSubmit()
          if (e.key === 'Escape')
            onDone()
        }}
        placeholder={rawWording ? 'Internal title (optional)' : 'Title / summary'}
        className="w-full border-b border-border/30 bg-transparent pb-1 text-sm outline-none transition-colors focus:border-sky-500/40 placeholder:text-muted-foreground/30"
      />

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={source}
          onChange={e => setSource(e.target.value)}
          placeholder="Source (email, Slack…)"
          className="w-36 border border-border/30 rounded-md bg-transparent px-2.5 py-1.5 text-xs outline-none transition-colors focus:border-border/60 placeholder:text-muted-foreground/30"
        />
        {activeMilestones.length > 0 && (
          <Select value={milestoneId ?? '__none'} onValueChange={v => setMilestoneId(v === '__none' ? undefined : v)}>
            <SelectTrigger className="h-7 w-auto gap-1 border-border/40 bg-muted/30 px-2.5 text-xs focus:ring-0 focus:ring-offset-0">
              <SelectValue placeholder="Milestone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none">No milestone</SelectItem>
              {activeMilestones.map(m => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
        <div className="ml-auto flex gap-3">
          <button onClick={onDone} className="text-xs text-muted-foreground hover:text-foreground">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!rawWording.trim() && !title.trim()}
            className="text-xs text-primary font-medium hover:text-primary/80 disabled:opacity-40"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
