import type { CreateWorkItemInput, UpdateWorkItemInput, WorkItemStatus } from '@shared/types'
import { and, eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { workItems } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

// Migrate old delivery status values that were renamed in the schema refactor.
// SQLite stores these as plain text — no DDL constraint enforces the enum.
const LEGACY_DELIVERY_MAP: Record<string, string> = {
  dev: 'none',
  test: 'ready_for_test',
  staging: 'production',
}
function normalizeDelivery<T extends { deliveryStatus: string }>(item: T): T {
  const mapped = LEGACY_DELIVERY_MAP[item.deliveryStatus]
  return mapped ? { ...item, deliveryStatus: mapped } : item
}

function resolveWorkItemBlockers(completedItemId: string, projectId: string) {
  const db = getDb()
  const allItems = db.select().from(workItems).where(eq(workItems.projectId, projectId)).all()
  for (const item of allItems) {
    const ids: string[] = item.blockedByWorkItemIds ?? []
    if (ids.includes(completedItemId)) {
      const updated = ids.filter(id => id !== completedItemId)
      db.update(workItems).set({ blockedByWorkItemIds: updated, updatedAt: now() }).where(eq(workItems.id, item.id)).run()
    }
  }
}

export const workItemQueries = {
  listByProject(projectId: string) {
    return getDb().select().from(workItems).where(eq(workItems.projectId, projectId)).orderBy(workItems.sortOrder).all().map(normalizeDelivery)
  },

  listByRequirement(requirementId: string) {
    return getDb().select().from(workItems).where(eq(workItems.requirementId, requirementId)).all().map(normalizeDelivery)
  },

  listByMilestone(milestoneId: string) {
    return getDb().select().from(workItems).where(eq(workItems.milestoneId, milestoneId)).all().map(normalizeDelivery)
  },

  getById(id: string) {
    const item = getDb().select().from(workItems).where(eq(workItems.id, id)).get() ?? null
    return item ? normalizeDelivery(item) : null
  },

  create(input: CreateWorkItemInput) {
    const id = nanoid()
    const ts = now()
    const db = getDb()
    const maxSeq = db.select({ val: sql<number>`max(seq_num)` }).from(workItems).where(eq(workItems.projectId, input.projectId)).get()?.val ?? 0
    const maxOrder = db.select({ val: sql<number>`max(sort_order)` }).from(workItems).where(eq(workItems.projectId, input.projectId)).get()?.val ?? -1
    db.insert(workItems).values({
      id,
      seqNum: maxSeq + 1,
      sortOrder: maxOrder + 1,
      labels: [],
      blockedByWorkItemIds: [],
      blockedByQuestionIds: [],
      deliveryStatus: 'none',
      type: 'task',
      ...input,
      createdAt: ts,
      updatedAt: ts,
    }).run()
    return this.getById(id)!
  },

  update(input: UpdateWorkItemInput) {
    const { id, ...rest } = input
    getDb().update(workItems).set({ ...rest, updatedAt: now() }).where(eq(workItems.id, id)).run()
    return this.getById(id)!
  },

  moveStatus(id: string, status: WorkItemStatus, sortOrder: number) {
    const item = this.getById(id)
    const completedAt = status === 'done' ? now() : null
    const resolvedAt = (status === 'done' && item?.type === 'bug') ? now() : (status !== 'done' ? null : item?.resolvedAt ?? null)
    getDb().update(workItems).set({ status, sortOrder, completedAt, resolvedAt, updatedAt: now() }).where(eq(workItems.id, id)).run()
    if (status === 'done' && item)
      resolveWorkItemBlockers(id, item.projectId)
  },

  reorder(projectId: string, status: WorkItemStatus, orderedIds: string[]) {
    const db = getDb()
    db.transaction(() => {
      orderedIds.forEach((id, index) => {
        db.update(workItems)
          .set({ sortOrder: index, updatedAt: now() })
          .where(and(eq(workItems.id, id), eq(workItems.projectId, projectId), eq(workItems.status, status)))
          .run()
      })
    })
  },

  delete(id: string) {
    getDb().delete(workItems).where(eq(workItems.id, id)).run()
  },
}
