import { sql } from 'drizzle-orm'
import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { projects, requirements } from './projects'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

export const milestones = sqliteTable('milestones', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  dueDate: integer('due_date'),
  completedAt: integer('completed_at'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})

export const workItems = sqliteTable('work_items', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  requirementId: text('requirement_id').references(() => requirements.id, { onDelete: 'set null' }),
  milestoneId: text('milestone_id').references(() => milestones.id, { onDelete: 'set null' }),
  seqNum: integer('seq_num').notNull().default(0),
  title: text('title').notNull(),
  description: text('description'),
  type: text('type').notNull().default('task'),
  status: text('status').notNull().default('todo'),
  priority: text('priority').notNull().default('medium'),
  deliveryStatus: text('delivery_status').notNull().default('none'),
  estimateHours: real('estimate_hours'),
  actualHours: real('actual_hours'),
  dueDate: integer('due_date'),
  completedAt: integer('completed_at'),
  sortOrder: integer('sort_order').notNull().default(0),
  labels: text('labels', { mode: 'json' }).$type<string[]>().notNull().default([]),
  blockedByWorkItemIds: text('blocked_by_work_item_ids', { mode: 'json' }).$type<string[]>().notNull().default([]),
  blockedByQuestionIds: text('blocked_by_question_ids', { mode: 'json' }).$type<string[]>().notNull().default([]),
  promotedFromQuestionId: text('promoted_from_question_id'),
  // Bug-specific optional fields
  severity: text('severity'),
  stepsToReproduce: text('steps_to_reproduce'),
  reportedBy: text('reported_by'),
  environment: text('environment'),
  expectedBehavior: text('expected_behavior'),
  actualBehavior: text('actual_behavior'),
  resolvedAt: integer('resolved_at'),
  linkedCommitShas: text('linked_commit_shas', { mode: 'json' }).$type<string[]>().notNull().default([]),
  ...timestamps,
})
