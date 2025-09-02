export interface ITopic {
	id: string;
	name: string;
	content?: string;
	version: number;
	parentTopicId?: string | null;
	createdAt: Date;
	updatedAt?: Date;

	// Hierarchy helpers
	isRoot(): boolean;
	hasParent(): boolean;
}
