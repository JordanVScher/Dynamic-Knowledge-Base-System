import type { Resource } from "../entities/Resource";
import type { Topic } from "../entities/Topic";

export interface ITopicRepository {
	create(topic: Topic, resources?: Resource[]): Topic;
	update(topic: Topic, resources?: Resource[]): void;
	findById(id: string): Topic | null;
	findByIdWithChildren(id: string): Topic | null;
	findChildren(parentId: string): Topic[];
	findParent(id: string): Topic | null;
	deleteById(ids: string | string[]): void;
}
