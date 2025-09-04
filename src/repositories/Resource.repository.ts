import type { SQLiteConnection } from "../config/db/SQLiteConnection";
import { Resource } from "../entities/Resource";
import type { IResourceRepository } from "./IResource.repository";

export class ResourceRepository implements IResourceRepository {
	private db: SQLiteConnection;

	constructor(db: SQLiteConnection) {
		this.db = db;
	}

	createMany(resources: Resource[]): void {
		if (resources.length === 0) return;

		const placeholders = resources
			.map(() => "(?, ?, ?, ?, ?, ?, ?)")
			.join(", ");

		const stmt = this.db.prepare(`
      INSERT INTO resources (id, topicId, url, description, type, createdAt, updatedAt) 
      VALUES ${placeholders}
    `);

		const values = resources.flatMap((r) => [
			r.id,
			r.topicId,
			r.url,
			r.description,
			r.type,
			r.createdAt.toISOString(),
			r.updatedAt?.toISOString(),
		]);

		stmt.run(values);
	}

	updateMany(resources: Resource[]): void {
		if (!resources.length) return;

		const placeholders = resources
			.map(() => "(?, ?, ?, ?, ?, ?, ?)")
			.join(", ");
		const values: (string | Date)[] = [];

		resources.forEach((r) => {
			values.push(
				r.id,
				r.topicId,
				r.url,
				r.description ?? "",
				r.type,
				r.createdAt?.toISOString() ?? new Date().toISOString(),
				r.updatedAt?.toISOString() ?? new Date().toISOString(),
			);
		});

		const sql = `
      INSERT INTO resources (id, topicId, url, description, type, createdAt, updatedAt)
      VALUES ${placeholders}
      ON CONFLICT(id) DO UPDATE SET
        url = excluded.url,
        description = excluded.description,
        type = excluded.type,
        updatedAt = excluded.updatedAt
    `;

		this.db.prepare(sql).run(...values);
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

	deleteMany(ids: string[]): void {
		if (!ids.length) return;

		const placeholders = ids.map(() => "?").join(", ");
		this.db
			.prepare(`DELETE FROM resources WHERE id IN (${placeholders})`)
			.run(...ids);
	}
}
