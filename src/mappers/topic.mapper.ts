import type { TopicResponseDTO } from "../dtos/TopicResponseDTO";
import type { Resource } from "../entities/Resource";
import type { Topic } from "../entities/Topic";
import { toResourceResponseDTOs } from "./resource.mapper";

export function toTopicResponseDTO(
	topic: Topic,
	resources: Resource[] = [],
	children: TopicResponseDTO[] = [],
	parent: TopicResponseDTO | null = null,
): TopicResponseDTO {
	return {
		id: topic.id,
		name: topic.name,
		content: topic.content,
		version: topic.version,
		parentTopicId: topic.parentTopicId,
		createdAt: topic.createdAt.toISOString(),
		updatedAt: topic.updatedAt?.toISOString(),
		children,
		parent,
		resources: toResourceResponseDTOs(resources),
	};
}
