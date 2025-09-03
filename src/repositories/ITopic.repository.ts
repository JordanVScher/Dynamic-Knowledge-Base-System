import type { IResource } from "../entities/IResource";
import type { ITopic } from "../entities/ITopic";

export interface ITopicRepository {
	create(topic: ITopic, resources?: IResource[]): ITopic;
	findById(id: string): ITopic | null;
	findChildren(parentId: string): ITopic[];
	findParent(id: string): ITopic | null;
	deleteById(id: string): void;
}
