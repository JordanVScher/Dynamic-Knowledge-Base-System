import type { CreateResourceDTO } from "./create-resource.dto";

export interface CreateTopicRequestDTO {
	name: string;
	content?: string;
	parentTopicId?: string | null;
	resources?: CreateResourceDTO[];
}
