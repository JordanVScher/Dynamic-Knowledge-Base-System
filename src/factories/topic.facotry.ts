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
		name: input.name,
		content: input.content,
		parentTopicId: input.parentTopicId ?? null,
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
	return existing;
}
