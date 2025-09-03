import type { SQLiteConnection } from "../config/db/SQLiteConnection";
import { Resource } from "../entities/Resource";
import type { IResourceRepository } from "./IResource.repository";

export class ResourceRepository implements IResourceRepository {
	private db: SQLiteConnection;

	constructor(db: SQLiteConnection) {
		this.db = db;
	}

	findByTopicId(topicId: string): Resource[] {
		const stmt = this.db.prepare(`SELECT * FROM resources WHERE topicId = ?`);
		const rows = stmt.all(topicId);

		return rows.map(
			(row: any) =>
				new Resource({
					id: row.id,
					topicId: row.topicId,
					url: row.url,
					description: row.description,
					type: row.type,
					createdAt: new Date(row.createdAt),
					updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
				}),
		);
	}

	deleteById(id: string): void {
		this.db.prepare("DELETE FROM resources WHERE id = ?").run(id);
	}
}
