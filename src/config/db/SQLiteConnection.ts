



import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

export class SQLiteConnection {
	private db: Database.Database;

	constructor(dbFilePath?: string) {
		const folder = path.join(process.cwd(), "/src/config/db");
		if (!fs.existsSync(folder)) fs.mkdirSync(folder);

		const filePath = dbFilePath || path.join(folder, "database.sqlite");
		this.db = new Database(filePath);
	}

	prepare(sql: string) {
		return this.db.prepare(sql);
	}

	transaction(fn: () => void) {
		const t = this.db.transaction(fn);
		t();
	}

	getInstance() {
		return this.db;
	}
}
