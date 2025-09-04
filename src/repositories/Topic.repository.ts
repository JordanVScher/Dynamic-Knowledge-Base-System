import type { SQLiteConnection } from "../config/db/SQLiteConnection";
import type { ITopic } from "../entities/ITopic";
import type { Resource } from "../entities/Resource";
import { Topic } from "../entities/Topic";
import type { ITopicRepository } from "./ITopic.repository";
import type { ResourceRepository } from "./Resource.repository";

export class TopicRepository implements ITopicRepository {
	private db: SQLiteConnection;
	private resourceRepo: ResourceRepository;

	constructor(db: SQLiteConnection, resourceRepo: ResourceRepository) {
		this.db = db;
		this.resourceRepo = resourceRepo;
	}

	create(topic: Topic, resources: Resource[] = []): Topic {
		this.db.transaction(() => {
			this.db
				.prepare(
					`INSERT INTO topics (id, name, content, version, parentTopicId, createdAt, updatedAt)
					 VALUES (?, ?, ?, ?, ?, ?, ?)`,
				)
				.run(
					topic.id,
					topic.name,
					topic.content,
					topic.version,
					topic.parentTopicId,
					topic.createdAt.toISOString(),
					topic.updatedAt?.toISOString() ?? topic.createdAt.toISOString(),
				);

			if (resources.length) {
				this.resourceRepo.createMany(resources);
			}
		});

		return topic;
	}

	update(topic: Topic, resources: Resource[] = []): void {
		this.db.transaction(() => {
			this.db
				.prepare(
					`UPDATE topics SET name = ?, content = ?, parentTopicId = ?, updatedAt = ? WHERE id = ?`,
				)
				.run(
					topic.name,
					topic.content,
					topic.parentTopicId,
					topic.updatedAt?.toISOString() ?? new Date().toISOString(),
					topic.id,
				);

			if (resources.length) {
				this.resourceRepo.updateMany(resources);
			}
		});
	}

	findById(id: string): Topic | null {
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

	findByIdWithChildren(id: string): Topic | null {
		const topic = this.findById(id);
		if (!topic) return null;

		const children = this.findChildren(id);
		topic.children = children
			.map((child) => this.findByIdWithChildren(child.id))
			.filter((c): c is Topic => c !== null);

		return topic;
	}

	findChildren(parentId: string): Topic[] {
		const stmt = this.db.prepare(
			"SELECT * FROM topics WHERE parentTopicId = ?",
		);
		const rows = stmt.all(parentId) as ITopic[];

		return rows.map(
			(row) =>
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

	deleteById(ids: string | string[]): void {
		if (Array.isArray(ids)) {
			const stmt = this.db.prepare(
				`DELETE FROM resources WHERE id IN (${ids.map(() => "?").join(",")})`,
			);
			stmt.run(...ids);
		} else {
			this.db.prepare("DELETE FROM resources WHERE id = ?").run(ids);
		}
	}
}
