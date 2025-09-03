import crypto from "node:crypto";
import type { CreateResourceDTO } from "../dtos/CreateResourceDTO";
import { Resource } from "../entities/Resource";

export function buildResourceEntities(
	topicId: string,
	resources: CreateResourceDTO[],
): Resource[] {
	return resources.map(
		(r) =>
			new Resource({
				id: crypto.randomUUID(),
				topicId,
				url: r.url,
				description: r.description,
				type: r.type,
			}),
	);
}
