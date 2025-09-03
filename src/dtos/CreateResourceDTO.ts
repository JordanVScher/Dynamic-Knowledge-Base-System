import type { ResourceType } from "../entities/enum/ResourceType";

export interface CreateResourceDTO {
	url: string;
	description: string;
	type: ResourceType;
}
