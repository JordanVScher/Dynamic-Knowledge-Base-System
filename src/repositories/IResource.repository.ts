import type { Resource } from "../entities/Resource";

export interface IResourceRepository {
	createMany(resources: Resource[]): void;
	updateMany(resources: Resource[]): void;
	findByTopicId(topicId: string): Resource[];
	deleteById(id: string): void;
	deleteMany(ids: string[]): void;
}
