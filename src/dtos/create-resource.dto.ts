import type { ResourceType } from "../entities/enum/resource-type.enum";

export interface CreateResourceDTO {
	url: string;
	description: string;
	type: ResourceType;
}
