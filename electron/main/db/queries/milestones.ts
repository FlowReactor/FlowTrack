import type { CreateMilestoneInput, Milestone, UpdateMilestoneInput } from '@shared/types'
import { and, eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { milestones, workItems } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

function withProgress(row: typeof milestones.$inferSelect): Milestone {
  const db = getDb()
  const taskCount = db
    .select({ count: sql<number>`count(*)` })
    .from(workItems)
    .where(eq(workItems.milestoneId, row.id))
    .get()
    ?.count ?? 0
  const completedTaskCount = db
    .select({ count: sql<number>`count(*)` })
    .from(workItems)
    .where(and(eq(workItems.milestoneId, row.id), eq(workItems.status, 'done')))
    .get()
    ?.count ?? 0
  return { ...row, labels: [], taskCount, completedTaskCount } as unknown as Milestone
}

export const milestoneQueries = {
  listByProject(projectId: string): Milestone[] {
    return getDb()
      .select()
      .from(milestones)
      .where(eq(milestones.projectId, projectId))
      .orderBy(milestones.sortOrder)
      .all()
      .map(withProgress)
  },

  getById(id: string): Milestone | null {
    const row = getDb().select().from(milestones).where(eq(milestones.id, id)).get()
    return row ? withProgress(row) : null
  },

  create(input: CreateMilestoneInput): Milestone {
    const id = nanoid()
    const ts = now()
    const maxOrder = getDb()
      .select({ val: sql<number>`max(sort_order)` })
      .from(milestones)
      .where(eq(milestones.projectId, input.projectId))
      .get()
      ?.val ?? -1
    getDb().insert(milestones).values({ id, sortOrder: maxOrder + 1, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateMilestoneInput): Milestone {
    const { id, ...rest } = input
    getDb().update(milestones).set({ ...rest, updatedAt: now() }).where(eq(milestones.id, id)).run()
    return this.getById(id)!
  },

  complete(id: string) {
    getDb().update(milestones).set({ completedAt: now(), updatedAt: now() }).where(eq(milestones.id, id)).run()
  },

  delete(id: string) {
    getDb().delete(milestones).where(eq(milestones.id, id)).run()
  },
}
