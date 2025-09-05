import type { ResourceResponse } from "./resource-response";

export interface TopicResponse {
	id: string;
	topicId: string;
	name: string;
	content?: string;
	version: number;
	parentTopicId?: string | null;
	createdAt: Date;
	updatedAt?: Date;
	children?: TopicResponse[] | null;
	parent?: TopicResponse | null;
	resources?: ResourceResponse[] | null;
}
