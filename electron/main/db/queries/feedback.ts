import type { CreateInboxItemInput, Question, Requirement, UpdateInboxItemInput, WorkItem, WorkItemType } from '@shared/types'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { feedback } from '../schema/index'
import { questionQueries } from './questions'
import { requirementQueries } from './requirements'
import { workItemQueries } from './workItems'

const INBOX_TYPE_TO_WORK_ITEM_TYPE: Record<string, WorkItemType> = {
  bug_report: 'bug',
  change_request: 'task',
  question: 'research',
  clarification: 'research',
  new_idea: 'research',
  approval_note: 'task',
}

function now() {
  return Math.floor(Date.now() / 1000)
}

export const inboxQueries = {
  listByProject(projectId: string) {
    return getDb().select().from(feedback).where(eq(feedback.projectId, projectId)).all()
  },

  getById(id: string) {
    return getDb().select().from(feedback).where(eq(feedback.id, id)).get() ?? null
  },

  create(input: CreateInboxItemInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(feedback).values({
      id,
      ...input,
      status: input.status ?? 'new',
      type: input.type ?? 'change_request',
      createdAt: ts,
      updatedAt: ts,
    }).run()
    return this.getById(id)!
  },

  update(input: UpdateInboxItemInput) {
    const { id, ...rest } = input
    getDb().update(feedback).set({ ...rest, updatedAt: now() }).where(eq(feedback.id, id)).run()
    return this.getById(id)!
  },

  convertToRequirement(id: string, projectId: string): Requirement {
    const item = this.getById(id)
    if (!item)
      throw new Error(`Inbox item ${id} not found`)
    // Prepend raw client wording so context travels with the requirement
    let description = item.description ?? undefined
    if (item.rawClientWording) {
      description = `Client: "${item.rawClientWording}"${description ? `\n\n${description}` : ''}`
    }
    const req = requirementQueries.create({
      projectId,
      title: item.title,
      description,
      milestoneId: item.milestoneId ?? undefined,
    })
    getDb().update(feedback).set({ convertedToRequirementId: req.id, status: 'converted', updatedAt: now() }).where(eq(feedback.id, id)).run()
    return req as unknown as Requirement
  },

  convertToWorkItem(id: string, projectId: string): WorkItem {
    const item = this.getById(id)
    if (!item)
      throw new Error(`Inbox item ${id} not found`)
    const type = INBOX_TYPE_TO_WORK_ITEM_TYPE[item.type] ?? 'task'
    let description = item.description ?? undefined
    if (item.rawClientWording) {
      description = `Client: "${item.rawClientWording}"${description ? `\n\n${description}` : ''}`
    }
    const workItem = workItemQueries.create({
      projectId,
      title: item.title,
      description,
      type,
      milestoneId: item.milestoneId ?? undefined,
      requirementId: item.requirementId ?? undefined,
      reportedBy: type === 'bug' ? (item.source ?? undefined) : undefined,
    })
    getDb().update(feedback).set({ convertedToWorkItemId: workItem.id, status: 'converted', updatedAt: now() }).where(eq(feedback.id, id)).run()
    return workItem as unknown as WorkItem
  },

  askQuestion(id: string, projectId: string): Question {
    const item = this.getById(id)
    if (!item)
      throw new Error(`Inbox item ${id} not found`)
    const q = questionQueries.create({ projectId, text: item.rawClientWording || item.title, questionType: 'client', inboxItemId: id })
    // Move to waiting_on_client — item is parked until the client responds
    getDb().update(feedback).set({ linkedQuestionId: q.id, status: 'waiting_on_client', updatedAt: now() }).where(eq(feedback.id, id)).run()
    return q as unknown as Question
  },

  delete(id: string) {
    getDb().delete(feedback).where(eq(feedback.id, id)).run()
  },
}

export const feedbackQueries = inboxQueries
