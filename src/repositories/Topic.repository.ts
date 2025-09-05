// src/repositories/Topic.repository.ts
import type { SQLiteConnection } from "../config/db/SQLiteConnection";
import type { Resource } from "../entities/Resource";
import { Topic } from "../entities/Topic";
import type { ResourceRepository } from "./Resource.repository";

export class TopicRepository {
	constructor(
		private readonly db: SQLiteConnection,
		private readonly resourceRepo: ResourceRepository,
	) {}

	create(topic: Topic, resources: Resource[] = []): void {
		this.db.transaction(() => {
			this.db
				.prepare(
					`INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
				)
				.run(
					topic.id,
					topic.topicKey,
					topic.name,
					topic.content,
					topic.version,
					topic.parentTopicId,
					topic.createdAt.toISOString(),
					topic.updatedAt?.toISOString(),
				);

			if (resources.length) {
				this.resourceRepo.createMany(resources);
			}
		});
	}

	update(topic: Topic, resources: Resource[] = []): Topic {
		const row = this.db
			.prepare(
				"SELECT MAX(version) as maxVersion FROM topics WHERE topicKey = ?",
			)
			.get(topic.topicKey) as any;

		const nextVersion = (row?.maxVersion ?? 0) + 1;
		topic.version = nextVersion;
		topic.updatedAt = new Date();

		this.db.transaction(() => {
			this.db
				.prepare(
					`INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
				)
				.run(
					topic.id,
					topic.topicKey,
					topic.name,
					topic.content,
					topic.version,
					topic.parentTopicId,
					topic.createdAt.toISOString(),
					topic.updatedAt?.toISOString(),
				);

			if (resources.length) {
				this.resourceRepo.createMany(resources);
			}
		});

		return topic;
	}

	findById(id: string): Topic | null {
		const row = this.db
			.prepare(
				"SELECT * FROM topics WHERE id = ? ORDER BY version DESC LIMIT 1",
			)
			.get(id) as any;

		if (!row) return null;

		return new Topic({
			id: row.id,
			topicKey: row.topicKey,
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

		const rows = this.db
			.prepare("SELECT * FROM topics WHERE parentTopicId = ?")
			.all(topic.id) as any[];

		topic.children =
			rows?.map(
				(row) =>
					new Topic({
						id: row.id,
						topicKey: row.topicKey,
						name: row.name,
						content: row.content,
						version: row.version,
						parentTopicId: row.parentTopicId,
						createdAt: new Date(row.createdAt),
						updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
					}),
			) ?? [];

		return topic;
	}

	deleteById(id: string): void {
		this.db.transaction(() => {
			this.db.prepare("DELETE FROM resources WHERE topicId = ?").run(id);
			this.db.prepare("DELETE FROM topics WHERE id = ?").run(id);
		});
	}

	findByTopicKeyAndVersion(topicKey: string, version: number): Topic | null {
		const row = this.db
			.prepare(
				"SELECT * FROM topics WHERE topicKey = ? AND version = ? LIMIT 1",
			)
			.get(topicKey, version) as any;

		if (!row) return null;

		return new Topic({
			id: row.id,
			topicKey: row.topicKey,
			name: row.name,
			content: row.content,
			version: row.version,
			parentTopicId: row.parentTopicId,
			createdAt: new Date(row.createdAt),
			updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
		});
	}

	findTreeById(id: string): Topic | null {
		const topic = this.findById(id);
		if (!topic) return null;

		return this.getChildrenRecursive(topic.id);
	}

getChildrenRecursive(id: string): Topic | null {
  const topic = this.findById(id);
  if (!topic) return null;

  const rows = this.db
    .prepare("SELECT * FROM topics WHERE parentTopicId = ?")
    .all(topic.id) as any[];

  topic.children = rows.map((row) => {
    const child = new Topic({
      id: row.id,
      topicKey: row.topicKey,
      name: row.name,
      content: row.content,
      version: row.version,
      parentTopicId: row.parentTopicId,
      createdAt: new Date(row.createdAt),
      updatedAt: row.updatedAt ? new Date(row.updatedAt) : undefined,
    });
    return this.getChildrenRecursive(child.id) ?? child;
  });

  return topic;
}

}
