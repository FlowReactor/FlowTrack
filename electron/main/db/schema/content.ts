import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

export const attachments = sqliteTable('attachments', {
  id: text('id').primaryKey(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  type: text('type').notNull(),
  name: text('name').notNull(),
  url: text('url'),
  filePath: text('file_path'),
  mimeType: text('mime_type'),
  sizeBytes: integer('size_bytes'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})

export const snippets = sqliteTable('snippets', {
  id: text('id').primaryKey(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  title: text('title').notNull(),
  content: text('content').notNull(),
  language: text('language').notNull().default('plaintext'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})

export const decisions = sqliteTable('decisions', {
  id: text('id').primaryKey(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  title: text('title').notNull(),
  rationale: text('rationale'),
  alternatives: text('alternatives'),
  decidedAt: integer('decided_at'),
  ...timestamps,
})

export const links = sqliteTable('links', {
  id: text('id').primaryKey(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  label: text('label').notNull(),
  url: text('url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})
