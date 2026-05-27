import type {
  BreakdownItem,
  Client,
  ClientUpdate,
  Contact,
  Decision,
  DropdownOption,
  InboxItem,
  LabelDefinition,
  Link,
  Milestone,
  Project,
  Question,
  Requirement,
  Snippet,
  WindowApi,
  WorkItem,
} from '@shared/types'
import { nanoid } from 'nanoid'

const nid = () => nanoid()
const now = () => Math.floor(Date.now() / 1000)
const ok = <T>(v: T): Promise<T> => Promise.resolve(v)

const clients = new Map<string, Client>()
const contacts = new Map<string, Contact>()
const projects = new Map<string, Project>()
const reqs = new Map<string, Requirement>()
const bItems = new Map<string, BreakdownItem>()
const questions = new Map<string, Question>()
const workItemsMap = new Map<string, WorkItem>()
const miles = new Map<string, Milestone>()
const inbox = new Map<string, InboxItem>()
const clientUpdates = new Map<string, ClientUpdate>()
const snippets = new Map<string, Snippet>()
const decisions = new Map<string, Decision>()
const links = new Map<string, Link>()
const labels = new Map<string, LabelDefinition>()
const dropdowns = new Map<string, DropdownOption>()
const workItemSeqs = new Map<string, number>()
const qSeqs = new Map<string, number>()

function nextSeq(m: Map<string, number>, k: string) {
  const n = (m.get(k) ?? 0) + 1
  m.set(k, n)
  return n
}
function todoCount(projectId: string) {
  return [...workItemsMap.values()].filter(t => t.projectId === projectId && t.status === 'todo').length
}

export const mockApi: WindowApi = {
  // ─── Clients ──────────────────────────────────────────────────────────────
  'clients:list': () => ok([...clients.values()].filter(c => !c.archivedAt)),
  'clients:get': id => ok(clients.get(id) ?? null),
  'clients:create': (input) => {
    const ts = now()
    const c: Client = { id: nid(), name: input.name, website: input.website ?? null, notes: input.notes ?? null, color: input.color ?? null, archivedAt: null, createdAt: ts, updatedAt: ts }
    clients.set(c.id, c)
    return ok(c)
  },
  'clients:update': (input) => {
    const c = { ...clients.get(input.id)!, ...input, updatedAt: now() }
    clients.set(c.id, c)
    return ok(c)
  },
  'clients:archive': (id) => {
    const c = clients.get(id)
    if (c)
      clients.set(id, { ...c, archivedAt: now() })
    return ok(undefined)
  },
  'clients:delete': (id) => {
    clients.delete(id)
    return ok(undefined)
  },

  // ─── Contacts ─────────────────────────────────────────────────────────────
  'contacts:listByClient': clientId => ok([...contacts.values()].filter(c => c.clientId === clientId)),
  'contacts:create': (input) => {
    const ts = now()
    const c: Contact = { id: nid(), clientId: input.clientId, isPrimary: input.isPrimary ?? false, name: input.name, title: input.title ?? null, email: input.email ?? null, phone: input.phone ?? null, canText: input.canText ?? false, whatsapp: input.whatsapp ?? false, notes: input.notes ?? null, createdAt: ts, updatedAt: ts }
    contacts.set(c.id, c)
    return ok(c)
  },
  'contacts:update': (input) => {
    const c = { ...contacts.get(input.id)!, ...input, updatedAt: now() }
    contacts.set(c.id, c)
    return ok(c)
  },
  'contacts:delete': (id) => {
    contacts.delete(id)
    return ok(undefined)
  },

  // ─── Projects ─────────────────────────────────────────────────────────────
  'projects:pickRootFolder': () => ok(null),
  'projects:list': () => ok([...projects.values()].filter(p => !p.archivedAt)),
  'projects:listByClient': clientId => ok([...projects.values()].filter(p => p.clientId === clientId && !p.archivedAt)),
  'projects:get': id => ok(projects.get(id) ?? null),
  'projects:create': (input) => {
    const ts = now()
    const p: Project = { id: nid(), clientId: input.clientId, name: input.name, description: input.description ?? null, status: input.status ?? 'active', outline: null, currentMode: 'plan', color: input.color ?? null, rootPath: null, currentMilestoneId: null, archivedAt: null, createdAt: ts, updatedAt: ts }
    projects.set(p.id, p)
    return ok(p)
  },
  'projects:update': (input) => {
    const p = { ...projects.get(input.id)!, ...input, updatedAt: now() }
    projects.set(p.id, p)
    return ok(p)
  },
  'projects:setMode': (id, mode) => {
    const p = projects.get(id)
    if (p)
      projects.set(id, { ...p, currentMode: mode, updatedAt: now() })
    return ok(undefined)
  },
  'projects:archive': (id) => {
    const p = projects.get(id)
    if (p)
      projects.set(id, { ...p, archivedAt: now() })
    return ok(undefined)
  },
  'projects:delete': (id) => {
    projects.delete(id)
    return ok(undefined)
  },

  // ─── Requirements ─────────────────────────────────────────────────────────
  'requirements:listByProject': projectId => ok([...reqs.values()].filter(r => r.projectId === projectId)),
  'requirements:get': id => ok(reqs.get(id) ?? null),
  'requirements:create': (input) => {
    const ts = now()
    const sortOrder = [...reqs.values()].filter(r => r.projectId === input.projectId).length
    const r: Requirement = { id: nid(), projectId: input.projectId, title: input.title, description: input.description ?? null, outline: input.outline ?? null, milestoneId: input.milestoneId ?? null, priority: input.priority ?? 'medium', status: input.status ?? 'draft', sortOrder, parentId: input.parentId ?? null, createdAt: ts, updatedAt: ts }
    reqs.set(r.id, r)
    return ok(r)
  },
  'requirements:update': (input) => {
    const r = { ...reqs.get(input.id)!, ...input, updatedAt: now() }
    reqs.set(r.id, r)
    return ok(r)
  },
  'requirements:reorder': (_, orderedIds) => {
    orderedIds.forEach((id, i) => {
      const r = reqs.get(id)
      if (r)
        reqs.set(id, { ...r, sortOrder: i })
    })
    return ok(undefined)
  },
  'requirements:delete': (id) => {
    reqs.delete(id)
    return ok(undefined)
  },

  // ─── Breakdown Items ──────────────────────────────────────────────────────
  'breakdownItems:listByRequirement': reqId => ok([...bItems.values()].filter(b => b.requirementId === reqId)),
  'breakdownItems:create': (input) => {
    const ts = now()
    const sortOrder = input.sortOrder ?? [...bItems.values()].filter(b => b.requirementId === input.requirementId).length
    const b: BreakdownItem = { id: nid(), requirementId: input.requirementId, text: input.text, isChecked: false, promotedWorkItemId: null, sortOrder, createdAt: ts, updatedAt: ts }
    bItems.set(b.id, b)
    return ok(b)
  },
  'breakdownItems:update': (input) => {
    const b = { ...bItems.get(input.id)!, ...input, updatedAt: now() }
    bItems.set(b.id, b)
    return ok(b)
  },
  'breakdownItems:check': (id, isChecked) => {
    const b = { ...bItems.get(id)!, isChecked, updatedAt: now() }
    bItems.set(id, b)
    return ok(b)
  },
  'breakdownItems:promote': (itemId, projectId) => {
    const item = bItems.get(itemId)!
    const ts = now()
    const seqNum = nextSeq(workItemSeqs, projectId)
    const req = reqs.get(item.requirementId)
    const wi: WorkItem = { id: nid(), projectId, requirementId: item.requirementId, milestoneId: req?.milestoneId ?? null, seqNum, title: item.text, description: null, type: 'task', status: 'todo', priority: 'medium', deliveryStatus: 'none', estimateHours: null, actualHours: null, dueDate: null, completedAt: null, sortOrder: todoCount(projectId), labels: [], blockedByWorkItemIds: [], blockedByQuestionIds: [], promotedFromQuestionId: null, severity: null, stepsToReproduce: null, reportedBy: null, environment: null, expectedBehavior: null, actualBehavior: null, resolvedAt: null, linkedCommitShas: [], createdAt: ts, updatedAt: ts }
    workItemsMap.set(wi.id, wi)
    bItems.set(itemId, { ...item, promotedWorkItemId: wi.id, updatedAt: ts })
    return ok(wi)
  },
  'breakdownItems:reorder': (_, orderedIds) => {
    orderedIds.forEach((id, i) => {
      const b = bItems.get(id)
      if (b)
        bItems.set(id, { ...b, sortOrder: i })
    })
    return ok(undefined)
  },
  'breakdownItems:delete': (id) => {
    bItems.delete(id)
    return ok(undefined)
  },

  // ─── Questions ────────────────────────────────────────────────────────────
  'questions:listByProject': projectId => ok([...questions.values()].filter(q => q.projectId === projectId)),
  'questions:create': (input) => {
    const ts = now()
    const seqNum = nextSeq(qSeqs, input.projectId)
    const sortOrder = [...questions.values()].filter(q => q.projectId === input.projectId).length
    const q: Question = { id: nid(), projectId: input.projectId, requirementId: input.requirementId ?? null, inboxItemId: input.inboxItemId ?? null, questionType: input.questionType ?? 'internal', seqNum, text: input.text, answer: null, answeredAt: null, promotedWorkItemId: null, sortOrder, createdAt: ts, updatedAt: ts }
    questions.set(q.id, q)
    return ok(q)
  },
  'questions:update': (input) => {
    const q = { ...questions.get(input.id)!, ...input, updatedAt: now() }
    questions.set(q.id, q)
    return ok(q)
  },
  'questions:answer': (id, answer) => {
    const q = { ...questions.get(id)!, answer, answeredAt: now(), updatedAt: now() }
    questions.set(id, q)
    return ok(q)
  },
  'questions:promoteAnswer': (questionId, projectId) => {
    const q = questions.get(questionId)!
    const ts = now()
    const seqNum = nextSeq(workItemSeqs, projectId)
    const req = q.requirementId ? reqs.get(q.requirementId) : undefined
    const wi: WorkItem = { id: nid(), projectId, requirementId: q.requirementId, milestoneId: req?.milestoneId ?? null, seqNum, title: q.text, description: null, type: 'task', status: 'todo', priority: 'medium', deliveryStatus: 'none', estimateHours: null, actualHours: null, dueDate: null, completedAt: null, sortOrder: todoCount(projectId), labels: [], blockedByWorkItemIds: [], blockedByQuestionIds: [], promotedFromQuestionId: questionId, severity: null, stepsToReproduce: null, reportedBy: null, environment: null, expectedBehavior: null, actualBehavior: null, resolvedAt: null, linkedCommitShas: [], createdAt: ts, updatedAt: ts }
    workItemsMap.set(wi.id, wi)
    questions.set(questionId, { ...q, promotedWorkItemId: wi.id, updatedAt: ts })
    return ok(wi)
  },
  'questions:delete': (id) => {
    questions.delete(id)
    return ok(undefined)
  },

  // ─── Work Items ───────────────────────────────────────────────────────────
  'workItems:listByProject': projectId => ok([...workItemsMap.values()].filter(t => t.projectId === projectId)),
  'workItems:listByRequirement': reqId => ok([...workItemsMap.values()].filter(t => t.requirementId === reqId)),
  'workItems:listByMilestone': milestoneId => ok([...workItemsMap.values()].filter(t => t.milestoneId === milestoneId)),
  'workItems:get': id => ok(workItemsMap.get(id) ?? null),
  'workItems:create': (input) => {
    const ts = now()
    const seqNum = nextSeq(workItemSeqs, input.projectId)
    const status = input.status ?? 'todo'
    const sortOrder = [...workItemsMap.values()].filter(t => t.projectId === input.projectId && t.status === status).length
    const wi: WorkItem = { id: nid(), projectId: input.projectId, requirementId: input.requirementId ?? null, milestoneId: input.milestoneId ?? null, seqNum, title: input.title, description: input.description ?? null, type: input.type ?? 'task', status, priority: input.priority ?? 'medium', deliveryStatus: input.deliveryStatus ?? 'none', estimateHours: input.estimateHours ?? null, actualHours: null, dueDate: input.dueDate ?? null, completedAt: null, sortOrder, labels: input.labels ?? [], blockedByWorkItemIds: [], blockedByQuestionIds: [], promotedFromQuestionId: input.promotedFromQuestionId ?? null, severity: input.severity ?? null, stepsToReproduce: input.stepsToReproduce ?? null, reportedBy: input.reportedBy ?? null, environment: input.environment ?? null, expectedBehavior: input.expectedBehavior ?? null, actualBehavior: input.actualBehavior ?? null, resolvedAt: null, linkedCommitShas: [], createdAt: ts, updatedAt: ts }
    workItemsMap.set(wi.id, wi)
    return ok(wi)
  },
  'workItems:update': (input) => {
    const wi = { ...workItemsMap.get(input.id)!, ...input, updatedAt: now() }
    workItemsMap.set(wi.id, wi)
    return ok(wi)
  },
  'workItems:moveStatus': (id, status, sortOrder) => {
    const wi = workItemsMap.get(id)
    if (wi)
      workItemsMap.set(id, { ...wi, status, sortOrder, updatedAt: now() })
    return ok(undefined)
  },
  'workItems:reorder': (_, _s, orderedIds) => {
    orderedIds.forEach((id, i) => {
      const wi = workItemsMap.get(id)
      if (wi)
        workItemsMap.set(id, { ...wi, sortOrder: i })
    })
    return ok(undefined)
  },
  'workItems:bulkSetDelivery': (ids, deliveryStatus) => {
    ids.forEach((id) => {
      const t = workItemsMap.get(id)
      if (t)
        workItemsMap.set(id, { ...t, deliveryStatus, updatedAt: now() })
    })
    return ok(undefined)
  },
  'workItems:delete': (id) => {
    workItemsMap.delete(id)
    return ok(undefined)
  },

  // ─── Work Item Events ─────────────────────────────────────────────────────
  'workItemEvents:listByItem': _workItemId => ok([]),

  // ─── Milestones ───────────────────────────────────────────────────────────
  'milestones:listByProject': projectId => ok([...miles.values()].filter(m => m.projectId === projectId)),
  'milestones:get': id => ok(miles.get(id) ?? null),
  'milestones:create': (input) => {
    const ts = now()
    const sortOrder = [...miles.values()].filter(m => m.projectId === input.projectId).length
    const m: Milestone = { id: nid(), projectId: input.projectId, name: input.name, description: input.description ?? null, dueDate: input.dueDate ?? null, completedAt: null, sortOrder, createdAt: ts, updatedAt: ts }
    miles.set(m.id, m)
    return ok(m)
  },
  'milestones:update': (input) => {
    const m = { ...miles.get(input.id)!, ...input, updatedAt: now() }
    miles.set(m.id, m)
    return ok(m)
  },
  'milestones:complete': (id) => {
    const m = miles.get(id)
    if (m)
      miles.set(id, { ...m, completedAt: now(), updatedAt: now() })
    return ok(undefined)
  },
  'milestones:delete': (id) => {
    miles.delete(id)
    return ok(undefined)
  },

  // ─── Inbox ────────────────────────────────────────────────────────────────
  'inbox:listByProject': projectId => ok([...inbox.values()].filter(i => i.projectId === projectId)),
  'inbox:create': (input) => {
    const ts = now()
    const item: InboxItem = {
      id: nid(),
      projectId: input.projectId,
      milestoneId: input.milestoneId ?? null,
      requirementId: input.requirementId ?? null,
      title: input.title,
      description: input.description ?? null,
      source: input.source ?? null,
      rawClientWording: input.rawClientWording ?? null,
      clientNote: input.clientNote ?? null,
      linkedQuestionId: null,
      type: input.type ?? 'change_request',
      status: input.status ?? 'new',
      convertedToRequirementId: null,
      convertedToWorkItemId: null,
      createdAt: ts,
      updatedAt: ts,
    }
    inbox.set(item.id, item)
    return ok(item)
  },
  'inbox:update': (input) => {
    const item = { ...inbox.get(input.id)!, ...input, updatedAt: now() }
    inbox.set(item.id, item)
    return ok(item)
  },
  'inbox:convertToRequirement': (inboxId, projectId) => {
    const item = inbox.get(inboxId)!
    const ts = now()
    const r: Requirement = { id: nid(), projectId, title: item.title, description: item.description, outline: null, milestoneId: item.milestoneId ?? null, priority: 'medium', status: 'draft', sortOrder: [...reqs.values()].filter(r => r.projectId === projectId).length, parentId: null, createdAt: ts, updatedAt: ts }
    reqs.set(r.id, r)
    inbox.set(inboxId, { ...item, status: 'converted', convertedToRequirementId: r.id, updatedAt: ts })
    return ok(r)
  },
  'inbox:convertToWorkItem': (inboxId, projectId) => {
    const item = inbox.get(inboxId)!
    const ts = now()
    const seqNum = nextSeq(workItemSeqs, projectId)
    const typeMap: Record<string, WorkItem['type']> = { bug_report: 'bug', change_request: 'task', question: 'research', clarification: 'research', new_idea: 'research', approval_note: 'task' }
    const type = typeMap[item.type] ?? 'task'
    const wi: WorkItem = { id: nid(), projectId, requirementId: item.requirementId ?? null, milestoneId: item.milestoneId ?? null, seqNum, title: item.title, description: item.description, type, status: 'todo', priority: 'medium', deliveryStatus: 'none', estimateHours: null, actualHours: null, dueDate: null, completedAt: null, sortOrder: todoCount(projectId), labels: [], blockedByWorkItemIds: [], blockedByQuestionIds: [], promotedFromQuestionId: null, severity: null, stepsToReproduce: null, reportedBy: type === 'bug' ? (item.source ?? null) : null, environment: null, expectedBehavior: null, actualBehavior: null, resolvedAt: null, linkedCommitShas: [], createdAt: ts, updatedAt: ts }
    workItemsMap.set(wi.id, wi)
    inbox.set(inboxId, { ...item, status: 'converted', convertedToWorkItemId: wi.id, updatedAt: ts })
    return ok(wi)
  },
  'inbox:askQuestion': (inboxId, projectId) => {
    const item = inbox.get(inboxId)!
    const ts = now()
    const seqNum = nextSeq(qSeqs, projectId)
    const q: Question = { id: nid(), projectId, requirementId: null, inboxItemId: inboxId, questionType: 'client', seqNum, text: item.rawClientWording || item.title, answer: null, answeredAt: null, promotedWorkItemId: null, sortOrder: [...questions.values()].filter(q => q.projectId === projectId).length, createdAt: ts, updatedAt: ts }
    questions.set(q.id, q)
    inbox.set(inboxId, { ...item, linkedQuestionId: q.id, status: 'waiting_on_client', updatedAt: ts })
    return ok(q)
  },
  'inbox:delete': (id) => {
    inbox.delete(id)
    return ok(undefined)
  },

  // ─── Client Updates ───────────────────────────────────────────────────────
  'clientUpdates:listByProject': projectId => ok([...clientUpdates.values()].filter(u => u.projectId === projectId)),
  'clientUpdates:create': (input) => {
    const ts = now()
    const u: ClientUpdate = { id: nid(), projectId: input.projectId, title: input.title ?? '', body: input.body ?? '', sentAt: null, createdAt: ts, updatedAt: ts }
    clientUpdates.set(u.id, u)
    return ok(u)
  },
  'clientUpdates:update': (input) => {
    const u = { ...clientUpdates.get(input.id)!, ...input, updatedAt: now() }
    clientUpdates.set(u.id, u)
    return ok(u)
  },
  'clientUpdates:markSent': (id) => {
    const u = clientUpdates.get(id)!
    const ts = now()
    const updated = { ...u, sentAt: ts, updatedAt: ts }
    clientUpdates.set(id, updated)
    return ok(updated)
  },
  'clientUpdates:delete': (id) => {
    clientUpdates.delete(id)
    return ok(undefined)
  },

  // ─── Attachments (browser no-op) ──────────────────────────────────────────
  'attachments:listByEntity': () => ok([]),
  'attachments:save': () => ok({ id: '', entityType: '', entityId: '', type: 'file' as const, name: '', url: null, filePath: null, mimeType: null, sizeBytes: null, sortOrder: 0, createdAt: 0, updatedAt: 0 }),
  'attachments:saveFromUrl': () => ok({ id: '', entityType: '', entityId: '', type: 'screenshot' as const, name: '', url: null, filePath: null, mimeType: null, sizeBytes: null, sortOrder: 0, createdAt: 0, updatedAt: 0 }),
  'attachments:saveBuffer': () => ok({ id: '', entityType: '', entityId: '', type: 'screenshot' as const, name: '', url: null, filePath: null, mimeType: null, sizeBytes: null, sortOrder: 0, createdAt: 0, updatedAt: 0 }),
  'attachments:getDataUrl': () => ok(null),
  'attachments:delete': () => ok(undefined),
  'attachments:openFile': () => ok(undefined),
  'attachments:pickFile': () => ok(null),

  // ─── Snippets ─────────────────────────────────────────────────────────────
  'snippets:listByEntity': (et, eid) => ok([...snippets.values()].filter(s => s.entityType === et && s.entityId === eid)),
  'snippets:create': (input) => {
    const ts = now()
    const sortOrder = [...snippets.values()].filter(s => s.entityType === input.entityType && s.entityId === input.entityId).length
    const s: Snippet = { id: nid(), entityType: input.entityType, entityId: input.entityId, title: input.title, content: input.content, language: input.language ?? 'text', sortOrder, createdAt: ts, updatedAt: ts }
    snippets.set(s.id, s)
    return ok(s)
  },
  'snippets:update': (input) => {
    const s = { ...snippets.get(input.id)!, ...input, updatedAt: now() }
    snippets.set(s.id, s)
    return ok(s)
  },
  'snippets:delete': (id) => {
    snippets.delete(id)
    return ok(undefined)
  },

  // ─── Decisions ────────────────────────────────────────────────────────────
  'decisions:listByEntity': (et, eid) => ok([...decisions.values()].filter(d => d.entityType === et && d.entityId === eid)),
  'decisions:create': (input) => {
    const ts = now()
    const d: Decision = { id: nid(), entityType: input.entityType, entityId: input.entityId, title: input.title, rationale: input.rationale ?? null, alternatives: input.alternatives ?? null, decidedAt: input.decidedAt ?? ts, createdAt: ts, updatedAt: ts }
    decisions.set(d.id, d)
    return ok(d)
  },
  'decisions:update': (input) => {
    const d = { ...decisions.get(input.id)!, ...input, updatedAt: now() }
    decisions.set(d.id, d)
    return ok(d)
  },
  'decisions:delete': (id) => {
    decisions.delete(id)
    return ok(undefined)
  },

  // ─── Links ────────────────────────────────────────────────────────────────
  'links:listByEntity': (et, eid) => ok([...links.values()].filter(l => l.entityType === et && l.entityId === eid)),
  'links:create': (input) => {
    const ts = now()
    const sortOrder = [...links.values()].filter(l => l.entityType === input.entityType && l.entityId === input.entityId).length
    const l: Link = { id: nid(), entityType: input.entityType, entityId: input.entityId, label: input.label, url: input.url, sortOrder, createdAt: ts, updatedAt: ts }
    links.set(l.id, l)
    return ok(l)
  },
  'links:delete': (id) => {
    links.delete(id)
    return ok(undefined)
  },
  'links:openExternal': (url) => {
    window.open(url, '_blank')
    return ok(undefined)
  },

  // ─── Labels ───────────────────────────────────────────────────────────────
  'labels:list': () => ok([...labels.values()]),
  'labels:create': (input) => {
    const ts = now()
    const l: LabelDefinition = { id: nid(), name: input.name, color: input.color, scope: input.scope ?? 'global', createdAt: ts, updatedAt: ts }
    labels.set(l.id, l)
    return ok(l)
  },
  'labels:update': (input) => {
    const l = { ...labels.get(input.id)!, ...input, updatedAt: now() }
    labels.set(l.id, l)
    return ok(l)
  },
  'labels:delete': (id) => {
    labels.delete(id)
    return ok(undefined)
  },

  // ─── Dropdowns ────────────────────────────────────────────────────────────
  'dropdowns:listByField': field => ok([...dropdowns.values()].filter(d => d.field === field).sort((a, b) => a.sortOrder - b.sortOrder)),
  'dropdowns:create': (input) => {
    const ts = now()
    const sortOrder = [...dropdowns.values()].filter(d => d.field === input.field).length
    const d: DropdownOption = { id: nid(), field: input.field, value: input.value, label: input.label, color: input.color ?? null, sortOrder, createdAt: ts, updatedAt: ts }
    dropdowns.set(d.id, d)
    return ok(d)
  },
  'dropdowns:reorder': (_, orderedIds) => {
    orderedIds.forEach((id, i) => {
      const d = dropdowns.get(id)
      if (d)
        dropdowns.set(id, { ...d, sortOrder: i })
    })
    return ok(undefined)
  },
  'dropdowns:delete': (id) => {
    dropdowns.delete(id)
    return ok(undefined)
  },

  // ─── Git (browser no-op) ─────────────────────────────────────────────────
  'git:getStatus': () => ok(null),
  'git:getLog': () => ok([]),

  // ─── System ───────────────────────────────────────────────────────────────
  'system:getAppVersion': () => ok('dev'),
  'system:getDbPath': () => ok('browser-mock'),
  'system:exportDb': () => ok(undefined),
  'system:importDb': () => ok(undefined),

  // ─── Window ───────────────────────────────────────────────────────────────
  'window:minimize': () => ok(undefined),
  'window:maximize': () => ok(undefined),
  'window:close': () => ok(undefined),
  'window:isMaximized': () => ok(false),
}
