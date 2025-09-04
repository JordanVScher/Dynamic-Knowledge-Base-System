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
		if (!topic.topicKey) {
			topic.topicKey = crypto.randomUUID();
		}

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

			if (resources.length > 0) {
				this.resourceRepo.createMany(resources);
			}
		});

		return topic;
	}

update(topic: Topic, resources: Resource[] = []): Topic {
  // Find the latest version number for this topicKey
  const row = this.db
    .prepare("SELECT MAX(version) as maxVersion FROM topics WHERE topicKey = ?")
    .get(topic.topicKey) as any;

  const nextVersion = (row?.maxVersion ?? 0) + 1;

  // Create a new topic instance for the new version
  const newTopic = new Topic({
    ...topic,
    id: crypto.randomUUID(), // new UUID for this version
    version: nextVersion,
    createdAt: new Date(),    // timestamp for new version
    updatedAt: new Date(),
  });

  this.db.transaction(() => {
    this.db
      .prepare(
        `INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        newTopic.id,
        newTopic.topicKey,
        newTopic.name,
        newTopic.content,
        newTopic.version,
        newTopic.parentTopicId,
        newTopic.createdAt.toISOString(),
        newTopic.updatedAt?.toISOString()
      );

    if (resources.length) {
      this.resourceRepo.createMany(resources);
    }
  });

  return newTopic;
}


	findById(id: string, version?: number): Topic | null {
		let row: ITopic | undefined;

		if (version !== undefined) {
			row = this.db
				.prepare(`SELECT * FROM topics WHERE id = ? AND version = ?`)
				.get(id, version) as ITopic;
		} else {
			row = this.db
				.prepare(
					`SELECT * FROM topics WHERE id = ? ORDER BY version DESC LIMIT 1`,
				)
				.get(id) as ITopic;
		}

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

	findByTopicKey(topicKey: string, version?: number): Topic | null {
		let row: ITopic | undefined;

		if (version !== undefined) {
			row = this.db
				.prepare(`SELECT * FROM topics WHERE topicKey = ? AND version = ?`)
				.get(topicKey, version) as ITopic;
		} else {
			row = this.db
				.prepare(
					`SELECT * FROM topics WHERE topicKey = ? ORDER BY version DESC LIMIT 1`,
				)
				.get(topicKey) as ITopic;
		}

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

		const children = this.findChildren(topic.id);
		topic.children = children
			.map((child) => this.findByIdWithChildren(child.id))
			.filter((t): t is Topic => t !== null);

		return topic;
	}

	findChildren(parentId: string, version?: number): Topic[] {
		const stmt = this.db.prepare(
			version !== undefined
				? "SELECT * FROM topics WHERE parentTopicId = ? AND version = ?"
				: "SELECT * FROM topics WHERE parentTopicId = ?",
		);

		const rows =
			version !== undefined
				? (stmt.all(parentId, version) as ITopic[])
				: (stmt.all(parentId) as ITopic[]);

		return rows.map(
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
		);
	}

	findParent(id: string): Topic | null {
		const row = this.db
			.prepare(`
        SELECT p.* 
        FROM topics t 
        JOIN topics p ON t.parentTopicId = p.id 
        WHERE t.id = ?
      `)
			.get(id) as ITopic | undefined;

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

	deleteById(id: string): void {
		const topic = this.findById(id);
		if (!topic) return;

		this.db.transaction(() => {
			const children = this.findChildren(id);
			for (const child of children) {
				this.deleteById(child.id);
			}

			const resources = this.resourceRepo.findByTopicId(id);
			if (resources.length > 0) {
				this.resourceRepo.deleteMany(resources.map((r) => r.id));
			}

			this.db.prepare("DELETE FROM topics WHERE id = ?").run(id);
		});
	}
}
