import type { CreateRequirementInput, UpdateRequirementInput } from '@shared/types'
import { eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { requirements } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const requirementQueries = {
  listByProject(projectId: string) {
    return getDb()
      .select()
      .from(requirements)
      .where(eq(requirements.projectId, projectId))
      .orderBy(requirements.sortOrder)
      .all()
  },

  getById(id: string) {
    return getDb().select().from(requirements).where(eq(requirements.id, id)).get() ?? null
  },

  create(input: CreateRequirementInput) {
    const id = nanoid()
    const ts = now()
    const maxOrder = getDb()
      .select({ val: sql<number>`max(sort_order)` })
      .from(requirements)
      .where(eq(requirements.projectId, input.projectId))
      .get()
      ?.val ?? -1
    getDb().insert(requirements).values({ id, sortOrder: maxOrder + 1, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateRequirementInput) {
    const { id, ...rest } = input
    getDb().update(requirements).set({ ...rest, updatedAt: now() }).where(eq(requirements.id, id)).run()
    return this.getById(id)!
  },

  reorder(_projectId: string, orderedIds: string[]) {
    const db = getDb()
    db.transaction(() => {
      orderedIds.forEach((id, index) => {
        db.update(requirements)
          .set({ sortOrder: index, updatedAt: now() })
          .where(eq(requirements.id, id))
          .run()
      })
    })
  },

  delete(id: string) {
    getDb().delete(requirements).where(eq(requirements.id, id)).run()
  },
}
