import path from 'node:path'
import process from 'node:process'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { app } from 'electron'
import * as schema from './schema/index'

type DB = ReturnType<typeof drizzle<typeof schema>>

let _db: DB | null = null

export function getDb(): DB {
  if (!_db)
    throw new Error('DB not initialized — call initDb() first')
  return _db
}

export function getDbPath(): string {
  return path.join(app.getPath('userData'), 'flowtrack.db')
}

export function initDb(): void {
  const dbPath = getDbPath()
  const sqlite = new Database(dbPath)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  _db = drizzle(sqlite, { schema })

  const migrationsFolder = app.isPackaged
    ? path.join(process.resourcesPath, 'migrations')
    : path.join(app.getAppPath(), 'electron', 'main', 'db', 'migrations')

  migrate(_db, { migrationsFolder })
}
