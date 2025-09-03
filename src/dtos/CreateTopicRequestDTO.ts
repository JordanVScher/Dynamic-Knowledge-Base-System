import type { CreateResourceDTO } from "./CreateResourceDTO";

export interface CreateTopicRequestDTO {
	name: string;
	content?: string;
	parentTopicId?: string | null;
	resources?: CreateResourceDTO[];
}
