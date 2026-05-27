import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { projects, requirements } from './projects'
import { milestones } from './work'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

// Inbox (DB table kept as 'feedback' for migration continuity)
export const feedback = sqliteTable('feedback', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  milestoneId: text('milestone_id').references(() => milestones.id, { onDelete: 'set null' }),
  requirementId: text('requirement_id').references(() => requirements.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  description: text('description'),
  source: text('source'),
  rawClientWording: text('raw_client_wording'),
  clientNote: text('client_note'),
  linkedQuestionId: text('linked_question_id'),
  type: text('type').notNull().default('change_request'),
  status: text('status').notNull().default('new'),
  convertedToRequirementId: text('converted_to_requirement_id'),
  convertedToWorkItemId: text('converted_to_work_item_id'),
  ...timestamps,
})

export const clientUpdates = sqliteTable('client_updates', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull().default(''),
  body: text('body').notNull().default(''),
  sentAt: integer('sent_at'),
  ...timestamps,
})
