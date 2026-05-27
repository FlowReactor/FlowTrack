import type { CreateDropdownOptionInput, CreateLabelInput, UpdateLabelInput } from '@shared/types'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { dropdownOptions, labelDefinitions } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const labelQueries = {
  listAll() {
    return getDb().select().from(labelDefinitions).all()
  },

  getById(id: string) {
    return getDb().select().from(labelDefinitions).where(eq(labelDefinitions.id, id)).get() ?? null
  },

  create(input: CreateLabelInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(labelDefinitions).values({ id, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  update(input: UpdateLabelInput) {
    const { id, ...rest } = input
    getDb().update(labelDefinitions).set({ ...rest, updatedAt: now() }).where(eq(labelDefinitions.id, id)).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(labelDefinitions).where(eq(labelDefinitions.id, id)).run()
  },
}

export const dropdownQueries = {
  listByField(field: string) {
    return getDb()
      .select()
      .from(dropdownOptions)
      .where(eq(dropdownOptions.field, field))
      .orderBy(dropdownOptions.sortOrder)
      .all()
  },

  getById(id: string) {
    return getDb().select().from(dropdownOptions).where(eq(dropdownOptions.id, id)).get() ?? null
  },

  create(input: CreateDropdownOptionInput) {
    const id = nanoid()
    const ts = now()
    getDb().insert(dropdownOptions).values({ id, sortOrder: 0, ...input, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  reorder(_field: string, orderedIds: string[]) {
    const db = getDb()
    db.transaction(() => {
      orderedIds.forEach((id, index) => {
        db.update(dropdownOptions)
          .set({ sortOrder: index, updatedAt: now() })
          .where(eq(dropdownOptions.id, id))
          .run()
      })
    })
  },

  delete(id: string) {
    getDb().delete(dropdownOptions).where(eq(dropdownOptions.id, id)).run()
  },
}
