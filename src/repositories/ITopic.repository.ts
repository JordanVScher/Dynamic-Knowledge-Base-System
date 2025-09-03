import type { ITopic } from "../entities/ITopic";

export interface ITopicRepository {
	findById(id: string): ITopic | null;
	findChildren(parentId: string): ITopic[];
	findParent(id: string): ITopic | null;
	deleteById(id: string): void;
}
