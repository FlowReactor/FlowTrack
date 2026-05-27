import type { CreateQuestionInput, UpdateQuestionInput } from '@shared/types'
import { eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { questions, requirements, workItems } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

function resolveQuestionBlockers(questionId: string, projectId: string) {
  const db = getDb()
  const allItems = db.select().from(workItems).where(eq(workItems.projectId, projectId)).all()
  for (const item of allItems) {
    const ids: string[] = item.blockedByQuestionIds ?? []
    if (ids.includes(questionId)) {
      const updated = ids.filter(id => id !== questionId)
      db.update(workItems).set({ blockedByQuestionIds: updated, updatedAt: now() }).where(eq(workItems.id, item.id)).run()
    }
  }
}

export const questionQueries = {
  listByProject(projectId: string) {
    return getDb().select().from(questions).where(eq(questions.projectId, projectId)).orderBy(questions.seqNum).all()
  },

  getById(id: string) {
    return getDb().select().from(questions).where(eq(questions.id, id)).get() ?? null
  },

  create(input: CreateQuestionInput) {
    const id = nanoid()
    const ts = now()
    const maxSeq = getDb().select({ val: sql<number>`max(seq_num)` }).from(questions).where(eq(questions.projectId, input.projectId)).get()?.val ?? 0
    const maxOrder = getDb().select({ val: sql<number>`max(sort_order)` }).from(questions).where(eq(questions.projectId, input.projectId)).get()?.val ?? -1
    getDb().insert(questions).values({
      id,
      seqNum: maxSeq + 1,
      sortOrder: maxOrder + 1,
      requirementId: input.requirementId ?? null,
      ...input,
      createdAt: ts,
      updatedAt: ts,
    }).run()
    return this.getById(id)!
  },

  update(input: UpdateQuestionInput) {
    const { id, ...rest } = input
    getDb().update(questions).set({ ...rest, updatedAt: now() }).where(eq(questions.id, id)).run()
    return this.getById(id)!
  },

  answer(id: string, answer: string) {
    const ts = now()
    getDb().update(questions).set({ answer, answeredAt: ts, updatedAt: ts }).where(eq(questions.id, id)).run()
    const q = this.getById(id)!
    resolveQuestionBlockers(id, q.projectId)
    return q
  },

  promoteAnswer(id: string, projectId: string) {
    const q = this.getById(id)
    if (!q?.answer)
      throw new Error('Question has no answer to promote')
    const db = getDb()
    const workItemId = nanoid()
    const ts = now()
    const maxSeq = db.select({ val: sql<number>`max(seq_num)` }).from(workItems).where(eq(workItems.projectId, projectId)).get()?.val ?? 0
    const maxOrder = db.select({ val: sql<number>`max(sort_order)` }).from(workItems).where(eq(workItems.projectId, projectId)).get()?.val ?? -1
    const requirement = q.requirementId
      ? db.select().from(requirements).where(eq(requirements.id, q.requirementId)).get()
      : null
    db.insert(workItems).values({
      id: workItemId,
      projectId,
      requirementId: q.requirementId,
      milestoneId: requirement?.milestoneId ?? null,
      seqNum: maxSeq + 1,
      title: q.answer,
      type: 'task',
      status: 'todo',
      priority: 'medium',
      deliveryStatus: 'none',
      sortOrder: maxOrder + 1,
      labels: [],
      blockedByWorkItemIds: [],
      blockedByQuestionIds: [],
      promotedFromQuestionId: id,
      createdAt: ts,
      updatedAt: ts,
    }).run()
    db.update(questions).set({ promotedWorkItemId: workItemId, updatedAt: ts }).where(eq(questions.id, id)).run()
    return db.select().from(workItems).where(eq(workItems.id, workItemId)).get()!
  },

  delete(id: string) {
    getDb().delete(questions).where(eq(questions.id, id)).run()
  },
}
