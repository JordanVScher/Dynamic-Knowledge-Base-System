import type { ITopic } from "../entities/ITopic";
import type { Resource } from "../entities/Resource";
import type { Topic } from "../entities/Topic";

export interface ITopicRepository {
	create(topic: Topic, resources?: Resource[]): Topic;
	update(topic: Topic, resources?: Resource[]): void;
	findById(id: string, version?: number): ITopic | null;
	findByIdWithChildren(id: string, version?: number): ITopic | null;
	findChildren(parentId: string, version: number): Topic[];
	findParent(id: string, version?: number): Topic | null;
	deleteById(id: string): void;
}
