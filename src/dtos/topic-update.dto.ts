import type { ResourceType } from "../entities/enum/resource-type.enum";

export interface ResourceUpdateDTO {
	id: string;
	url?: string;
	description?: string;
	type?: ResourceType;
}

export interface TopicUpdateDTO {
	name?: string;
	content?: string;
	parentTopicId?: string | null;
	resources?: ResourceUpdateDTO[];
}
