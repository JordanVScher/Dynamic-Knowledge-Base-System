import type { ResourceType } from "./enum/ResourceType";

export interface IResource {
	id: string;
	topicId: string;
	url: string;
	description?: string;
	type: ResourceType;
	createdAt: Date;
	updatedAt?: Date;
}
