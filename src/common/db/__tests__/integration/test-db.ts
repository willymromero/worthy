import * as fs from "fs";
import * as path from "path";

import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

import * as schema from "../../../../../db/schema";

export function readMigrationSql(): string {
  return fs.readFileSync(
    path.join(process.cwd(), "drizzle/0000_initial.sql"),
    "utf-8",
  );
}

export function splitMigrationStatements(sql: string): string[] {
  return sql
    .split(/-->\s*statement-breakpoint/)
    .map((statement) => statement.trim())
    .filter(Boolean);
}

export function applyMigrationSql(sqlite: Database.Database, sql?: string) {
  const migrationSql = sql ?? readMigrationSql();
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
