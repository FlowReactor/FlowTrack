import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { getDb } from '../index'
import { workItemEvents } from '../schema/index'

function now() {
  return Math.floor(Date.now() / 1000)
}

interface CreateEventInput {
  workItemId: string
  type: string
  fromValue?: string | null
  toValue?: string | null
  note?: string | null
}

export const workItemEventQueries = {
  listByItem(workItemId: string) {
    return getDb()
      .select()
      .from(workItemEvents)
      .where(eq(workItemEvents.workItemId, workItemId))
      .orderBy(workItemEvents.createdAt)
      .all()
  },

  create(input: CreateEventInput) {
    const id = nanoid()
    getDb().insert(workItemEvents).values({
      id,
      workItemId: input.workItemId,
      type: input.type,
      fromValue: input.fromValue ?? null,
      toValue: input.toValue ?? null,
      note: input.note ?? null,
      createdAt: now(),
    }).run()
  },
}
