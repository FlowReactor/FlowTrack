import type { CreateDecisionInput, UpdateDecisionInput } from '@shared/types'
import { and, eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { decisions } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const decisionQueries = {
  listByEntity(entityType: string, entityId: string) {
    return getDb()
      .select()
      .from(decisions)
      .where(and(eq(decisions.entityType, entityType), eq(decisions.entityId, entityId)))
      .all()
  },

  getById(id: string) {
    return getDb().select().from(decisions).where(eq(decisions.id, id)).get() ?? null
  },

  create(input: CreateDecisionInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(decisions).values({ id, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateDecisionInput) {
    const { id, ...rest } = input
    getDb().update(decisions).set({ ...rest, updatedAt: now() }).where(eq(decisions.id, id)).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(decisions).where(eq(decisions.id, id)).run()
  },
}
