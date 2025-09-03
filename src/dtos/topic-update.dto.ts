import type { ResourceType } from "../entities/enum/ResourceType";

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
