import type { IResource } from "../entities/IResource";

export interface IResourceRepository {
	createMany(resources: IResource[]): void;
	findByTopicId(topicId: string): IResource[];
	deleteById(topicId: string): void;
}
