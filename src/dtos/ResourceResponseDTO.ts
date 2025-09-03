import type { ResourceType } from "../entities/enum/ResourceType";

export interface ResourceResponseDTO {
	id: string;
	topicId: string;
	url: string;
	description?: string;
	type: ResourceType;
	createdAt: string;
	updatedAt?: string;
}
