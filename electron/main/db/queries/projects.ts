import type { AppMode, CreateProjectInput, UpdateProjectInput } from '@shared/types'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { projects } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const projectQueries = {
  listAll() {
    return getDb().select().from(projects).all()
  },

  listByClient(clientId: string) {
    return getDb().select().from(projects).where(eq(projects.clientId, clientId)).all()
  },

  getById(id: string) {
    return getDb().select().from(projects).where(eq(projects.id, id)).get() ?? null
  },

  create(input: CreateProjectInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(projects).values({ id, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateProjectInput) {
    const { id, ...rest } = input
    getDb().update(projects).set({ ...rest, updatedAt: now() }).where(eq(projects.id, id)).run()
    return this.getById(id)!
  },

  setMode(id: string, mode: AppMode) {
    getDb().update(projects).set({ currentMode: mode, updatedAt: now() }).where(eq(projects.id, id)).run()
  },

  archive(id: string) {
    getDb().update(projects).set({ archivedAt: now(), updatedAt: now() }).where(eq(projects.id, id)).run()
  },

  delete(id: string) {
    getDb().delete(projects).where(eq(projects.id, id)).run()
  },
}
