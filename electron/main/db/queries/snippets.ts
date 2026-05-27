import type { CreateSnippetInput, UpdateSnippetInput } from '@shared/types'
import { and, eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { snippets } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const snippetQueries = {
  listByEntity(entityType: string, entityId: string) {
    return getDb()
      .select()
      .from(snippets)
      .where(and(eq(snippets.entityType, entityType), eq(snippets.entityId, entityId)))
      .orderBy(snippets.sortOrder)
      .all()
  },

  getById(id: string) {
    return getDb().select().from(snippets).where(eq(snippets.id, id)).get() ?? null
  },

  create(input: CreateSnippetInput) {
    const id = nanoid()
    const ts = now()
    const maxOrder = getDb()
      .select({ val: sql<number>`max(sort_order)` })
      .from(snippets)
      .where(and(eq(snippets.entityType, input.entityType), eq(snippets.entityId, input.entityId)))
      .get()
      ?.val ?? -1
    getDb().insert(snippets).values({ id, sortOrder: maxOrder + 1, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateSnippetInput) {
    const { id, ...rest } = input
    getDb().update(snippets).set({ ...rest, updatedAt: now() }).where(eq(snippets.id, id)).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(snippets).where(eq(snippets.id, id)).run()
  },
}
