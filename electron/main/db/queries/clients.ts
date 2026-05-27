import type { CreateClientInput, UpdateClientInput } from '@shared/types'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { clients } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const clientQueries = {
  listAll() {
    return getDb().select().from(clients).all()
  },

  getById(id: string) {
    return getDb().select().from(clients).where(eq(clients.id, id)).get() ?? null
  },

  create(input: CreateClientInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(clients).values({ id, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateClientInput) {
    const { id, ...rest } = input
    getDb().update(clients).set({ ...rest, updatedAt: now() }).where(eq(clients.id, id)).run()
    return this.getById(id)!
  },

  archive(id: string) {
    getDb().update(clients).set({ archivedAt: now(), updatedAt: now() }).where(eq(clients.id, id)).run()
  },

  delete(id: string) {
    getDb().delete(clients).where(eq(clients.id, id)).run()
  },
}
