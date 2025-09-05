import type { ResourceResponseDTO } from "./resource-response.dto";

export interface TopicResponseDTO {
	id: string;
	name: string;
	content?: string;
	version: number;
	parentTopicId?: string | null;
	createdAt: string;
	updatedAt?: string;
	children: TopicResponseDTO[];
	parent: TopicResponseDTO | null;
	resources: ResourceResponseDTO[];
}
