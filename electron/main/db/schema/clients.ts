import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

export const clients = sqliteTable('clients', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  website: text('website'),
  notes: text('notes'),
  color: text('color'),
  archivedAt: integer('archived_at'),
  ...timestamps,
})

export const contacts = sqliteTable('contacts', {
  id: text('id').primaryKey(),
  clientId: text('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  isPrimary: integer('is_primary', { mode: 'boolean' }).notNull().default(false),
  name: text('name').notNull(),
  title: text('title'),
  email: text('email'),
  phone: text('phone'),
  canText: integer('can_text', { mode: 'boolean' }).notNull().default(false),
  whatsapp: integer('whatsapp', { mode: 'boolean' }).notNull().default(false),
  notes: text('notes'),
  ...timestamps,
})
