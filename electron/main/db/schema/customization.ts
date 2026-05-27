import { sql } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

const timestamps = {
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
}

export const labelDefinitions = sqliteTable('label_definitions', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  color: text('color').notNull(),
  scope: text('scope').notNull().default('global'),
  ...timestamps,
})

export const dropdownOptions = sqliteTable('dropdown_options', {
  id: text('id').primaryKey(),
  field: text('field').notNull(),
  value: text('value').notNull(),
  label: text('label').notNull(),
  color: text('color'),
  sortOrder: integer('sort_order').notNull().default(0),
  ...timestamps,
})
