import crypto from "node:crypto";
import type { ResourceType } from "../entities/enum/resource-type.enum";
import { Resource } from "../entities/Resource";

export interface CreateResourceDTO {
	url: string;
	description?: string;
	type: ResourceType;
}

interface ResourceCreateInput {
	topicId: string;
	url: string;
	description?: string;
	type: ResourceType;
}

interface ResourceUpdateInput {
	existing: Resource;
	url?: string;
	description?: string;
	type?: ResourceType;
}

export function createResource(input: ResourceCreateInput): Resource {
	return new Resource({
		id: crypto.randomUUID(),
		topicId: input.topicId,
		url: input.url,
		description: input.description,
		type: input.type,
	});
}

export function updateResource(input: ResourceUpdateInput): Resource {
	const { existing, url, description, type } = input;
	existing.url = url ?? existing.url;
	existing.description = description ?? existing.description;
	existing.type = type ?? existing.type;
	existing.updatedAt = new Date();
	return existing;
}

export function bulkCreateResources(
	resources: CreateResourceDTO[],
	topicId: string,
): Resource[] {
	return resources.map((r) => createResource({ ...r, topicId }));
}

export function bulkUpdateResources(
	resources: ResourceUpdateInput[],
): Resource[] {
	return resources.map((r) => updateResource(r));
}
