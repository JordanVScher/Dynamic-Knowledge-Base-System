import type { SQLiteConnection } from "../config/db/SQLiteConnection";
import type { ITopic } from "../entities/ITopic";
import { Topic } from "../entities/Topic";
import type { ITopicRepository } from "./ITopic.repository";

export class TopicRepository implements ITopicRepository {
	private db: SQLiteConnection;

	constructor(db: SQLiteConnection) {
		this.db = db;
	}

	findById(id: string): ITopic | null {
		const row = this.db
			.prepare(
				`SELECT id, name, content, version, parentTopicId, createdAt, updatedAt FROM topics WHERE id = ?`,
			)
			.get(id) as ITopic;

		if (!row) return null;

		return new Topic({
			id: row.id,
			name: row.name,
			content: row.content,
			version: row.version,
			parentTopicId: row.parentTopicId,
			createdAt: new Date(row.createdAt),
			updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
		});
	}

	findChildren(parentId: string): Topic[] {
		const stmt = this.db.prepare(
			"SELECT * FROM topics WHERE parentTopicId = ?",
		);
		const rows = stmt.all(parentId) as ITopic[];

		return rows.map(
			(row: ITopic) =>
				new Topic({
					id: row.id,
					name: row.name,
					content: row.content,
					version: row.version,
					parentTopicId: row.parentTopicId,
					createdAt: new Date(row.createdAt),
					updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
				}),
		);
	}

	findParent(id: string): Topic | null {
		const stmt = this.db.prepare(`
      SELECT p.* 
      FROM topics t 
      JOIN topics p ON t.parentTopicId = p.id 
      WHERE t.id = ?
    `);
		const row = stmt.get(id) as ITopic;

		if (!row) return null;

		return new Topic({
			id: row.id,
			name: row.name,
			content: row.content,
			version: row.version,
			parentTopicId: row.parentTopicId,
			createdAt: new Date(row.createdAt),
			updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
		});
	}
}
