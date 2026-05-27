import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { projects, requirements } from './projects'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

export const breakdownItems = sqliteTable('breakdown_items', {
  id: text('id').primaryKey(),
  requirementId: text('requirement_id').notNull().references(() => requirements.id, { onDelete: 'cascade' }),
  text: text('text').notNull(),
  isChecked: integer('is_checked', { mode: 'boolean' }).notNull().default(false),
  promotedWorkItemId: text('promoted_work_item_id'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})

export const questions = sqliteTable('questions', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  requirementId: text('requirement_id').references(() => requirements.id, { onDelete: 'set null' }),
  inboxItemId: text('inbox_item_id'),
  questionType: text('question_type').notNull().default('internal'),
  seqNum: integer('seq_num').notNull(),
  text: text('text').notNull(),
  answer: text('answer'),
  answeredAt: integer('answered_at'),
  promotedWorkItemId: text('promoted_work_item_id'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})
