import type { CreateContactInput, UpdateContactInput } from '@shared/types'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { contacts } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const contactQueries = {
  listByClient(clientId: string) {
    return getDb().select().from(contacts).where(eq(contacts.clientId, clientId)).all()
  },

  getById(id: string) {
    return getDb().select().from(contacts).where(eq(contacts.id, id)).get() ?? null
  },

  create(input: CreateContactInput) {
    const id = nanoid()
    const ts = now()
    const { canText = false, whatsapp = false, isPrimary = false, ...rest } = input
    getDb().insert(contacts).values({ id, canText, whatsapp, isPrimary, ...rest, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateContactInput) {
    const { id, ...rest } = input
    getDb().update(contacts).set({ ...rest, updatedAt: now() }).where(eq(contacts.id, id)).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(contacts).where(eq(contacts.id, id)).run()
  },
}
