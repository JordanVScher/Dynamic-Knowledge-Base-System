export interface ITopic {
	id: string;
	topicKey: string;
	name: string;
	content?: string;
	version: number;
	parentTopicId?: string | null;
	createdAt: Date;
	updatedAt?: Date;

	children?: ITopic[];
	addChild?(child: ITopic): void;
	removeChild?(childId: string): void;
}
