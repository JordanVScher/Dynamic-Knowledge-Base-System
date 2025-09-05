import type { ResourceType } from "./enum/resource-type.enum";

export interface IResource {
	id: string;
	topicId: string;
	url: string;
	description?: string;
	type: ResourceType;
	createdAt: Date;
	updatedAt?: Date;
}
