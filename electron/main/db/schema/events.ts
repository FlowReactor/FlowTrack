import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { workItems } from './work'

export const workItemEvents = sqliteTable('work_item_events', {
  id: text('id').primaryKey(),
  workItemId: text('work_item_id').notNull().references(() => workItems.id, { onDelete: 'cascade' }),
  type: text('type').notNull(), // 'created' | 'status_changed' | 'delivery_changed' | 'attachment_added'
  fromValue: text('from_value'),
  toValue: text('to_value'),
  note: text('note'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
})
