import type { CreateBreakdownItemInput, UpdateBreakdownItemInput } from '@shared/types'
import { eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { breakdownItems, requirements, workItems } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const breakdownItemQueries = {
  listByRequirement(requirementId: string) {
    return getDb().select().from(breakdownItems).where(eq(breakdownItems.requirementId, requirementId)).orderBy(breakdownItems.sortOrder).all()
  },

  getById(id: string) {
    return getDb().select().from(breakdownItems).where(eq(breakdownItems.id, id)).get() ?? null
  },

  create(input: CreateBreakdownItemInput) {
    const id = nanoid()
    const ts = now()
    const maxOrder = getDb()
      .select({ val: sql<number>`max(sort_order)` })
      .from(breakdownItems)
      .where(eq(breakdownItems.requirementId, input.requirementId))
      .get()
      ?.val ?? -1
    getDb().insert(breakdownItems).values({ id, sortOrder: maxOrder + 1, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateBreakdownItemInput) {
    const { id, ...rest } = input
    getDb().update(breakdownItems).set({ ...rest, updatedAt: now() }).where(eq(breakdownItems.id, id)).run()
    return this.getById(id)!
  },

  check(id: string, isChecked: boolean) {
    getDb().update(breakdownItems).set({ isChecked, updatedAt: now() }).where(eq(breakdownItems.id, id)).run()
    return this.getById(id)!
  },

  promote(id: string, projectId: string) {
    const item = this.getById(id)
    if (!item)
      throw new Error('Breakdown item not found')
    const db = getDb()
    const workItemId = nanoid()
    const ts = now()
    const maxSeq = db.select({ val: sql<number>`max(seq_num)` }).from(workItems).where(eq(workItems.projectId, projectId)).get()?.val ?? 0
    const maxOrder = db.select({ val: sql<number>`max(sort_order)` }).from(workItems).where(eq(workItems.projectId, projectId)).get()?.val ?? -1
    const requirement = db.select().from(requirements).where(eq(requirements.id, item.requirementId)).get()
    db.insert(workItems).values({
      id: workItemId,
      projectId,
      requirementId: item.requirementId,
      milestoneId: requirement?.milestoneId ?? null,
      seqNum: maxSeq + 1,
      title: item.text,
      type: 'task',
      status: 'todo',
      priority: 'medium',
      deliveryStatus: 'none',
      sortOrder: maxOrder + 1,
      labels: [],
      blockedByWorkItemIds: [],
      blockedByQuestionIds: [],
      createdAt: ts,
      updatedAt: ts,
    }).run()
    db.update(breakdownItems).set({ promotedWorkItemId: workItemId, updatedAt: ts }).where(eq(breakdownItems.id, id)).run()
    return db.select().from(workItems).where(eq(workItems.id, workItemId)).get()!
  },

  reorder(_requirementId: string, orderedIds: string[]) {
    const db = getDb()
    db.transaction(() => {
      orderedIds.forEach((id, index) => {
        db.update(breakdownItems).set({ sortOrder: index, updatedAt: now() }).where(eq(breakdownItems.id, id)).run()
      })
    })
  },

  delete(id: string) {
    getDb().delete(breakdownItems).where(eq(breakdownItems.id, id)).run()
  },
}
