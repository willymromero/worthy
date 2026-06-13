import * as fs from "fs";
import * as path from "path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "../../../../../db/schema";

const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");

export function readMigrationSql(filename?: string): string {
  if (filename) {
    return fs.readFileSync(path.join(MIGRATIONS_DIR, filename), "utf-8");
  }

  return readAllMigrationSql();
}

export function readAllMigrationSql(): string {
  const journalPath = path.join(MIGRATIONS_DIR, "meta/_journal.json");
  const journal = JSON.parse(fs.readFileSync(journalPath, "utf-8")) as {
    entries: { tag: string }[];
  };

  return journal.entries
    .map((entry) => fs.readFileSync(path.join(MIGRATIONS_DIR, `${entry.tag}.sql`), "utf-8"))
    .join("\n--> statement-breakpoint\n");
}

export function splitMigrationStatements(sql: string): string[] {
  return sql
    .split(/-->\s*statement-breakpoint/)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

export function applyMigrationSql(sqlite: Database.Database, sql?: string) {
  const migrationSql = sql ?? readAllMigrationSql();
  const statements = splitMigrationStatements(migrationSql);

  for (const statement of statements) {
    sqlite.exec(statement);
  }
}

export function createTestDb(name?: string) {
  const dbName = name ?? `test-${Date.now()}-${Math.random()}`;
  const sqlite = new Database(`:memory:`);
  sqlite.pragma(`database_list`); // ensure connection is open
  const db = drizzle(sqlite, { schema });

  return { db, sqlite, dbName };
}

export function createMigratedTestDb(name?: string) {
  const { db, sqlite, dbName } = createTestDb(name);
  applyMigrationSql(sqlite);
  return { db, sqlite, dbName };
}
