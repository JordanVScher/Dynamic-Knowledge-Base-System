import crypto from "node:crypto";
import { Topic } from "../entities/Topic";

interface TopicCreateInput {
	name: string;
	content?: string;
	parentTopicId?: string | null;
}

export function createTopic(input: TopicCreateInput): Topic {
	return new Topic({
		id: crypto.randomUUID(),
		topicKey: crypto.randomUUID(), // Unique key for versioning
		name: input.name,
		content: input.content,
		parentTopicId: input.parentTopicId ?? null,
		version: 1,
	});
}

export function updateTopic(
	existing: Topic,
	input: Partial<TopicCreateInput>,
): Topic {
	existing.name = input.name ?? existing.name;
	existing.content = input.content ?? existing.content;
	existing.parentTopicId = input.parentTopicId ?? existing.parentTopicId;
	existing.updatedAt = new Date();
	// Increment version for versioning system
	existing.version += 1;

	return existing;
}
