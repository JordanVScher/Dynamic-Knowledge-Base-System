import type { ResourceResponseDTO } from "../dtos/resource-response.dto";
import type { Resource } from "../entities/Resource";

export function toResourceResponseDTO(resource: Resource): ResourceResponseDTO {
	return {
		id: resource.id,
		topicId: resource.topicId,
		url: resource.url,
		description: resource.description,
		type: resource.type,
		createdAt: resource.createdAt.toISOString(),
		updatedAt: resource.updatedAt?.toISOString(),
	};
}

export function toResourceResponseDTOs(
	resources: Resource[],
): ResourceResponseDTO[] {
	return resources.map(toResourceResponseDTO);
}
