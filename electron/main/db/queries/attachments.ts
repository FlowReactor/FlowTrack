import type { SaveAttachmentInput } from '@shared/types'
import { and, eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { attachments } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

export const attachmentQueries = {
  listByEntity(entityType: string, entityId: string) {
    return getDb()
      .select()
      .from(attachments)
      .where(and(eq(attachments.entityType, entityType), eq(attachments.entityId, entityId)))
      .orderBy(attachments.sortOrder)
      .all()
  },

  getById(id: string) {
    return getDb().select().from(attachments).where(eq(attachments.id, id)).get() ?? null
  },

  create(input: SaveAttachmentInput & { filePath?: string, sizeBytes?: number }) {
    const id = nanoid()
    const ts = now()
    const { sourcePath: _sourcePath, ...rest } = input
    getDb().insert(attachments).values({ id, ...rest, sortOrder: 0, createdAt: ts, updatedAt: ts }).run()
    return this.getById(id)!
  },

  delete(id: string) {
    getDb().delete(attachments).where(eq(attachments.id, id)).run()
  },
}
