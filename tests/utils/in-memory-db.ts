import { SQLiteConnection } from "../../src/config/db/sqllite-connection";

export function createInMemoryDB(): SQLiteConnection {
  const db = new SQLiteConnection(":memory:");

  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT,
      role TEXT,
      createdAt TEXT
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS resources (
      id TEXT PRIMARY KEY,
      topicId TEXT,
      url TEXT,
      description TEXT,
      type TEXT,
      createdAt TEXT,
      updatedAt TEXT
    )
  `).run();

  db.prepare(`
    CREATE TABLE IF NOT EXISTS topics (
      id TEXT PRIMARY KEY,
      topicKey TEXT,
      name TEXT,
      content TEXT,
      version INTEGER,
      parentTopicId TEXT,
      createdAt TEXT,
      updatedAt TEXT
    )
  `).run();

  return db;
}
