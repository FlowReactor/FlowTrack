import type { CreateLinkInput } from '@shared/types'
import { and, eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { links } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const linkQueries = {
  listByEntity(entityType: string, entityId: string) {
    return getDb()
      .select()
      .from(links)
      .where(and(eq(links.entityType, entityType), eq(links.entityId, entityId)))
      .orderBy(links.sortOrder)
      .all()
  },

  getById(id: string) {
    return getDb().select().from(links).where(eq(links.id, id)).get() ?? null
  },

  create(input: CreateLinkInput) {
    const id = nanoid()
    const ts = now()
    const maxOrder = getDb()
      .select({ val: sql<number>`max(sort_order)` })
      .from(links)
      .where(and(eq(links.entityType, input.entityType), eq(links.entityId, input.entityId)))
      .get()
      ?.val ?? -1
    getDb().insert(links).values({ id, sortOrder: maxOrder + 1, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(links).where(eq(links.id, id)).run()
  },
}
