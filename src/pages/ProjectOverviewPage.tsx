import type { WorkItem } from '@shared/types'
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Inbox,
  MessageSquare,
  PackageOpen,
  Send,
  Zap,
} from 'lucide-react'
import { useLayoutEffect, useReducer } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useClientUpdates } from '@/hooks/useClientUpdates'
import { useInbox } from '@/hooks/useInbox'
import { useMilestones } from '@/hooks/useMilestones'
import { useProject, useUpdateProject } from '@/hooks/useProjects'
import { useQuestions } from '@/hooks/useQuestions'
import { useWorkItemsByProject } from '@/hooks/useWorkItems'
import { replaceReducer } from '@/lib/reducers'
import { cn } from '@/lib/utils'

const ID_PREFIX: Record<string, string> = { task: 'T', bug: 'B', change: 'C', research: 'R', chore: 'H' }
const ID_COLOR: Record<string, string> = {
  task: 'text-slate-400',
  bug: 'text-rose-400',
  change: 'text-amber-400',
  research: 'text-violet-400',
  chore: 'text-muted-foreground/40',
}

function relTime(ts: number): string {
  const d = Math.floor(Date.now() / 1000) - ts
  if (d < 60)
    return 'just now'
  if (d < 3600)
    return `${Math.floor(d / 60)}m ago`
  if (d < 86400)
    return `${Math.floor(d / 3600)}h ago`
  if (d < 604800)
    return `${Math.floor(d / 86400)}d ago`
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function fmtDate(ts: number) {
  return new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function nextAction(projectId: string, ctx: {
  blocked: number
  doneNotTest: number
  newInbox: number
  clientQ: number
  inTest: number
}): { label: string, href: string } | null {
  const b = `/projects/${projectId}/build`
  if (ctx.blocked > 0)
    return { label: `Unblock ${ctx.blocked} item${ctx.blocked > 1 ? 's' : ''}`, href: b }
  if (ctx.doneNotTest > 0)
    return { label: `${ctx.doneNotTest} item${ctx.doneNotTest > 1 ? 's' : ''} ready for test`, href: b }
  if (ctx.newInbox > 0)
    return { label: `Process ${ctx.newInbox} inbox item${ctx.newInbox > 1 ? 's' : ''}`, href: `/projects/${projectId}/inbox` }
  if (ctx.clientQ > 0)
    return { label: `Answer ${ctx.clientQ} client question${ctx.clientQ > 1 ? 's' : ''}`, href: `/projects/${projectId}/plan` }
  if (ctx.inTest > 0)
    return { label: `${ctx.inTest} item${ctx.inTest > 1 ? 's' : ''} ready for production`, href: b }
  return null
}

export function ProjectOverviewPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const { data: project } = useProject(projectId)
  const updateProject = useUpdateProject()
  const { data: workItems = [] } = useWorkItemsByProject(projectId)
  const { data: milestones = [] } = useMilestones(projectId)
  const { data: questions = [] } = useQuestions(projectId)
  const { data: inboxItems = [] } = useInbox(projectId)
  const { data: clientUpdates = [] } = useClientUpdates(projectId)

  if (!projectId)
    return null

  const activeMilestones = milestones.filter(m => !m.completedAt).sort((a, b) => a.sortOrder - b.sortOrder)
  // Use explicit current milestone if set, otherwise first active
  const ms = project?.currentMilestoneId
    ? milestones.find(m => m.id === project.currentMilestoneId) ?? activeMilestones[0]
    : activeMilestones[0]

  const msItems = ms ? workItems.filter(t => t.milestoneId === ms.id) : []
  const msTotal = msItems.length
  const msDone = msItems.filter(t => t.status === 'done').length
  const msBlocked = msItems.filter(t => t.status === 'blocked').length
  const msReview = msItems.filter(t => t.status === 'review').length
  const msReadyTest = msItems.filter(t => t.deliveryStatus === 'ready_for_test').length
  const msProgress = msTotal > 0 ? Math.round((msDone / msTotal) * 100) : 0

  const readyForTest = workItems.filter(t => t.deliveryStatus === 'ready_for_test').length
  const inTest = workItems.filter(t => t.deliveryStatus === 'testing').length
  const inProd = workItems.filter(t => t.deliveryStatus === 'production').length
  const reported = workItems.filter(t => t.deliveryStatus === 'reported').length

  const newInbox = inboxItems.filter(i => i.status === 'new' || i.status === 'triaging').length
  const clientQ = questions.filter(q => q.questionType === 'client' && !q.answeredAt).length
  const lastUpdate = clientUpdates.filter(u => u.sentAt).sort((a, b) => (b.sentAt ?? 0) - (a.sentAt ?? 0))[0]

  const recentItems = [...workItems].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6)
  const nav = {
    build: `/projects/${projectId}/build`,
    inbox: `/projects/${projectId}/inbox`,
    plan: `/projects/${projectId}/plan`,
    report: `/projects/${projectId}/report`,
  }
  const suggestion = nextAction(projectId, { blocked: msBlocked, doneNotTest: readyForTest, newInbox, clientQ, inTest })

  if (workItems.length === 0 && milestones.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center px-6 text-center">
        <p className="mb-2 text-base font-semibold">Start by writing what this project must accomplish.</p>
        <p className="mb-8 text-sm text-muted-foreground/60">Each requirement becomes a unit of work you can break down and ship.</p>
        <Button onClick={() => navigate(nav.plan)}>Add first requirement</Button>
      </div>
    )
  }

  function setCurrentMilestone(id: string) {
    updateProject.mutate({ id: projectId!, currentMilestoneId: id === '__none' ? null : id })
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-6 py-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_268px]">

          {/* Left column */}
          <div className="min-w-0 space-y-4">

            {/* Current Focus */}
            <section className="border border-border/60 rounded-xl bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] text-muted-foreground/50 font-semibold tracking-wider uppercase">Current Focus</p>
                {activeMilestones.length > 0 && (
                  <Select value={ms?.id ?? '__none'} onValueChange={setCurrentMilestone}>
                    <SelectTrigger className="h-6 w-auto gap-1 border-border/30 bg-transparent px-2 py-0 text-[10px] text-muted-foreground/40 transition-colors hover:text-muted-foreground focus:ring-0 focus:ring-offset-0">
                      <SelectValue placeholder="Set milestone" />
                      <ChevronDown className="h-3 w-3 opacity-50" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none">No milestone</SelectItem>
                      {activeMilestones.map(m => (
                        <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {ms
                ? (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold">{ms.name}</p>
                          {ms.dueDate && (
                            <p className="mt-0.5 text-[11px] text-muted-foreground/50">
                              Due
                              {fmtDate(ms.dueDate)}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground/50 font-semibold font-mono">
                          {msDone}
                          /
                          {msTotal}
                        </span>
                      </div>

                      <div className="h-1.5 overflow-hidden rounded-full bg-muted/60">
                        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${msProgress}%` }} />
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {msBlocked > 0 && (
                          <button onClick={() => navigate(nav.build)} className="flex items-center gap-1 text-[11px] text-rose-400 transition-colors hover:text-rose-300">
                            <AlertTriangle className="h-3 w-3" />
                            {msBlocked}
                            {' '}
                            blocked
                          </button>
                        )}
                        {msReview > 0 && (
                          <span className="text-[11px] text-amber-400">
                            {msReview}
                            {' '}
                            in review
                          </span>
                        )}
                        {msReadyTest > 0 && (
                          <span className="text-[11px] text-sky-400">
                            {msReadyTest}
                            {' '}
                            ready for test
                          </span>
                        )}
                        {msBlocked === 0 && msReview === 0 && msReadyTest === 0 && msTotal > 0 && (
                          <span className="text-[11px] text-emerald-400/70">All clear</span>
                        )}
                      </div>
                    </>
                  )
                : (
                    <p className="text-sm text-muted-foreground/50">
                      No active milestone —
                      {' '}
                      <button onClick={() => navigate(nav.plan)} className="text-primary hover:underline">create one</button>
                    </p>
                  )}

              {suggestion && (
                <div className="flex items-center gap-2 border border-primary/15 rounded-lg bg-primary/6 px-3 py-2">
                  <Zap className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="flex-1 text-xs">{suggestion.label}</span>
                  <button onClick={() => navigate(suggestion.href)} className="flex shrink-0 items-center gap-0.5 text-[11px] text-primary transition-colors hover:text-primary/70">
                    Go
                    {' '}
                    <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              )}
            </section>

            {/* Delivery Pipeline */}
            <section className="space-y-2">
              <p className="text-[10px] text-muted-foreground/50 font-semibold tracking-wider uppercase">Delivery Pipeline</p>
              <button
                className="grid grid-cols-4 w-full gap-2 text-left"
                onClick={() => navigate(nav.build, { state: { tab: 'delivery' } })}
              >
                {[
                  { label: 'Ready for test', count: readyForTest, color: 'text-sky-400' },
                  { label: 'In test', count: inTest, color: 'text-amber-400' },
                  { label: 'Production', count: inProd, color: 'text-emerald-400' },
                  { label: 'Reported', count: reported, color: 'text-violet-400' },
                ].map(({ label, count, color }) => (
                  <div key={label} className={cn('rounded-lg border border-border/50 bg-muted/20 p-3 text-center transition-colors hover:bg-muted/40', count === 0 && 'opacity-40')}>
                    <p className={cn('text-xl font-bold tabular-nums', color)}>{count}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground/60 tracking-wider uppercase">{label}</p>
                  </div>
                ))}
              </button>
            </section>

            {/* Recent Movement */}
            <section className="space-y-2">
              <p className="text-[10px] text-muted-foreground/50 font-semibold tracking-wider uppercase">Recent Movement</p>
              <div className="border border-border/60 rounded-xl bg-card divide-y divide-border/40">
                {recentItems.length === 0
                  ? (
                      <p className="px-4 py-3 text-xs text-muted-foreground/40">No activity yet</p>
                    )
                  : (
                      recentItems.map(item => (
                        <button
                          key={item.id}
                          onClick={() => navigate(nav.build, { state: { openItemId: item.id } })}
                          className="group w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/20"
                        >
                          <span className={cn('text-[10px] font-mono font-semibold shrink-0', ID_COLOR[item.type] ?? 'text-muted-foreground/40')}>
                            {ID_PREFIX[item.type] ?? '?'}
                            -
                            {item.seqNum}
                          </span>
                          <ItemStatusDot item={item} />
                          <span className="line-clamp-1 flex-1 text-xs text-muted-foreground transition-colors group-hover:text-foreground">{item.title}</span>
                          <span className="shrink-0 text-[10px] text-muted-foreground/40">{relTime(item.updatedAt)}</span>
                        </button>
                      ))
                    )}
              </div>
            </section>
          </div>

          {/* Right rail */}
          <div className="space-y-3">

            {/* Client Loop */}
            <div className="border border-border/60 rounded-xl bg-card p-3.5 space-y-2.5">
              <p className="text-[10px] text-muted-foreground/50 font-semibold tracking-wider uppercase">Client Loop</p>

              <SignalRow icon={Inbox} color="text-sky-400" label="New inbox" count={newInbox} onClick={() => navigate(nav.inbox)} />
              <SignalRow icon={MessageSquare} color="text-amber-400" label="Waiting on client" count={clientQ} onClick={() => navigate(nav.plan, { state: { tab: 'questions' } })} />
              <SignalRow icon={PackageOpen} color="text-emerald-400" label="In production" count={inProd} onClick={() => navigate(nav.build, { state: { tab: 'delivery' } })} />

              <div className="border-t border-border/30 pt-2.5 space-y-1">
                <div className="flex items-center gap-1.5">
                  <Send className="h-3 w-3 text-muted-foreground/35" />
                  <span className="text-[11px] text-muted-foreground/40">Last update sent</span>
                </div>
                {lastUpdate
                  ? (
                      <button onClick={() => navigate(nav.report)} className="group w-full text-left">
                        <p className="line-clamp-1 text-xs text-muted-foreground transition-colors group-hover:text-foreground">{lastUpdate.title}</p>
                        <p className="text-[10px] text-muted-foreground/40">{fmtDate(lastUpdate.sentAt!)}</p>
                      </button>
                    )
                  : (
                      <button onClick={() => navigate(nav.report)} className="text-[11px] text-muted-foreground/40 transition-colors hover:text-primary">
                        No updates sent yet
                      </button>
                    )}
              </div>
            </div>

            <OverviewNotes projectId={projectId} outline={project?.outline ?? undefined} />
          </div>
        </div>
      </div>
    </div>
  )
}

function ItemStatusDot({ item }: { item: WorkItem }) {
  const dotColor: Record<string, string> = {
    done: 'bg-emerald-500',
    in_progress: 'bg-violet-500',
    review: 'bg-amber-400',
    blocked: 'bg-rose-500',
    todo: 'bg-slate-400',
    cancelled: 'bg-muted-foreground/30',
  }
  return <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColor[item.status] ?? 'bg-muted-foreground/30')} />
}

function SignalRow({ icon: Icon, color, label, count, onClick }: {
  icon: React.ElementType
  color: string
  label: string
  count: number
  onClick: () => void
}) {
  const active = count > 0
  return (
    <button onClick={onClick} disabled={!active} className="group w-full flex items-center gap-2">
      <Icon className={cn('h-3.5 w-3.5 shrink-0', active ? color : 'text-muted-foreground/25')} />
      <span className={cn('text-xs flex-1 text-left', active ? 'text-foreground' : 'text-muted-foreground/40')}>{label}</span>
      {active
        ? (
            <span className={cn('text-xs font-mono font-semibold', color)}>{count}</span>
          )
        : (
            <span className="text-[11px] text-muted-foreground/25">—</span>
          )}
    </button>
  )
}

function OverviewNotes({ projectId, outline }: { projectId: string, outline: string | undefined }) {
  const update = useUpdateProject()
  const [text, setText] = useReducer(replaceReducer<string>, outline ?? '')
  useLayoutEffect(() => {
    setText(outline ?? '')
  }, [outline])

  function handleBlur() {
    const val = text.trim() || undefined
    if (val !== (outline?.trim() || undefined))
      update.mutate({ id: projectId, outline: val })
  }

  return (
    <div className="border border-border/60 rounded-xl bg-card p-3.5">
      <p className="mb-2 text-[10px] text-muted-foreground/50 font-semibold tracking-wider uppercase">Notes</p>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        onBlur={handleBlur}
        placeholder="Brain dump, meeting notes…"
        rows={5}
        className="w-full resize-none border-0 bg-transparent text-xs text-muted-foreground leading-relaxed outline-none placeholder:text-muted-foreground/30"
      />
    </div>
  )
}
