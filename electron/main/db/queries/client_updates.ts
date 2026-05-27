import type { CreateClientUpdateInput, UpdateClientUpdateInput } from '@shared/types'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { clientUpdates } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const clientUpdateQueries = {
  listByProject(projectId: string) {
    return getDb().select().from(clientUpdates).where(eq(clientUpdates.projectId, projectId)).all()
  },

  getById(id: string) {
    return getDb().select().from(clientUpdates).where(eq(clientUpdates.id, id)).get() ?? null
  },

  create(input: CreateClientUpdateInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(clientUpdates).values({ id, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateClientUpdateInput) {
    const { id, ...rest } = input
    getDb().update(clientUpdates).set({ ...rest, updatedAt: now() }).where(eq(clientUpdates.id, id)).run()
    return this.getById(id)!
  },

  markSent(id: string) {
    const ts = now()
    getDb().update(clientUpdates).set({ sentAt: ts, updatedAt: ts }).where(eq(clientUpdates.id, id)).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(clientUpdates).where(eq(clientUpdates.id, id)).run()
  },
}
