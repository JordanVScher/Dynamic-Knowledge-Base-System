import type { Resource } from "../entities/Resource";

export interface IResourceRepository {
	findByTopicId(topicId: string): Resource[];
	deleteById(topicId: string): void;
}
