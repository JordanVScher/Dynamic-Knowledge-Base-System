import type { ITopic } from "../entities/ITopic";
import type { Resource } from "../entities/Resource";
import type { ResourceResponse } from "../responses/resource-response";
import type { TopicResponse } from "../responses/topic-response";

export function toResourceResponse(resource: Resource): ResourceResponse {
	return {
		id: resource.id,
		topicId: resource.topicId,
		url: resource.url,
		description: resource.description ?? "",
		type: resource.type,
		createdAt: resource.createdAt,
		updatedAt: resource.updatedAt,
	};
}

export function toResourceResponseList(
	resources: Resource[] | null = null,
): ResourceResponse[] | null {
	if (!resources) return null;
	return resources.map(toResourceResponse);
}

export function toTopicResponse(
	topic: ITopic,
	resources: ResourceResponse[] | null = null,
	includeChildren = true,
): TopicResponse {
	return {
		id: topic.id,
		topicId: topic.topicKey,
		name: topic.name,
		content: topic.content,
		version: topic.version,
		parentTopicId: topic.parentTopicId ?? null,
		createdAt: topic.createdAt,
		updatedAt: topic.updatedAt,
		children: includeChildren
			? (topic.children?.map((c) =>
					toTopicResponse(c, null, includeChildren),
				) ?? null)
			: null,
		parent: null,
		resources,
	};
}
