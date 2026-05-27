import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { clients } from './clients'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  status: text('status').notNull().default('active'),
  outline: text('outline'),
  currentMode: text('current_mode').notNull().default('plan'),
  color: text('color'),
  rootPath: text('root_path'),
  currentMilestoneId: text('current_milestone_id'),
  archivedAt: integer('archived_at'),
  ...timestamps,
})

export const requirements = sqliteTable('requirements', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  outline: text('outline'),
  milestoneId: text('milestone_id'),
  priority: text('priority').notNull().default('medium'),
  status: text('status').notNull().default('draft'),
  sortOrder: integer('sort_order').notNull().default(0),
  parentId: text('parent_id'),
  ...timestamps,
})
