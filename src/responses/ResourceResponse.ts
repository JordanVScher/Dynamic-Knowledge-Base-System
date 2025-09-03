export interface ResourceResponse {
	id: string;
	topicId: string;
	url: string;
	description?: string;
	type: string;
	createdAt: Date;
	updatedAt?: Date;
}
