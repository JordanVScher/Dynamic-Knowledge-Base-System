import type { CreateTopicRequestDTO } from "../dtos/create-topic-request;dto";
import type { TopicUpdateDTO } from "../dtos/topic-update.dto";
import type { Resource } from "../entities/Resource";
import type { Topic } from "../entities/Topic";
import {
	bulkCreateResources,
	bulkUpdateResources,
} from "../factories/resource.factory";
import { createTopic, updateTopic } from "../factories/topic.factory";
import findShortestPath from "../helpers/find-shortest-path";
import {
	toResourceResponseList,
	toTopicResponse,
} from "../mappers/topic.mapper";
import type { ResourceRepository } from "../repositories/resource.repository";
import type { TopicRepository } from "../repositories/topic.repository";
import type { ErrorTypes } from "../responses/error-types";
import type { TopicResponse } from "../responses/topic-response";
import type { TopicPathResponse } from "../responses/topic-tree-node";

export class ServiceError extends Error {
	public readonly errorType: keyof typeof ErrorTypes;

	constructor(errorType: keyof typeof ErrorTypes) {
		super(errorType);
		this.errorType = errorType;
	}
}

export class TopicService {
	constructor(
		private readonly topicRepo: TopicRepository,
		private readonly resourceRepo: ResourceRepository,
	) {}

	createTopic(data: CreateTopicRequestDTO): TopicResponse {
		if (data.parentTopicId) {
			const parentTopic = this.topicRepo.findById(data.parentTopicId);
			if (!parentTopic) throw new ServiceError("PARENT_TOPIC_NOT_FOUND");
		}

		const topic = createTopic({
			name: data.name,
			content: data.content,
			parentTopicId: data.parentTopicId,
		});

		const resources: Resource[] = bulkCreateResources(
			data.resources ?? [],
			topic.id,
		);

		this.topicRepo.create(topic, resources);

		const createdTopic = this.topicRepo.findByIdWithChildren(topic.id);
		const createdResources = this.resourceRepo.findByTopicId(topic.id);

		if (!createdTopic) throw new ServiceError("TOPIC_CREATE_FAILURE");

		return toTopicResponse(createdTopic, createdResources);
	}

	updateTopic(id: string, data: TopicUpdateDTO): TopicResponse {
		const currentTopic = this.topicRepo.findById(id);
		if (!currentTopic) throw new ServiceError("TOPIC_NOT_FOUND");

		updateTopic(currentTopic, data);
		const newTopic = this.topicRepo.update(currentTopic);

		if (data.resources?.length) {
			const existingResources = this.resourceRepo.findByTopicId(id);

			const toUpdate = data.resources
				.filter((r) => r.id)
				.map((r) => {
					const existing = existingResources.find((er) => er.id === r.id);
					if (!existing) throw new ServiceError("RESOURCE_NOT_FOUND_ON_TOPIC");
					return { existing, ...r };
				});

			const toCreate = data.resources
				.filter((r) => !r.id)
				.map((r) => ({
					url: r.url!,
					description: r.description ?? "",
					type: r.type!,
				}));

			const resourceEntities: Resource[] = [
				...bulkUpdateResources(toUpdate),
				...bulkCreateResources(toCreate, newTopic.id),
			];

			this.resourceRepo.createMany(resourceEntities.filter((r) => !r.id));
		}

		const updatedTopic = this.topicRepo.findByIdWithChildren(newTopic.id);
		const updatedResources = this.resourceRepo.findByTopicId(newTopic.id);

		if (!updatedTopic) throw new ServiceError("TOPIC_UPDATE_FAILURE");

		return toTopicResponse(updatedTopic, updatedResources);
	}

	getTopicById(
		id: string,
		includeChildren = false,
		includeParent = false,
		includeResources = false,
	): TopicResponse {
		const topic = includeChildren
			? this.topicRepo.findByIdWithChildren(id)
			: this.topicRepo.findById(id);

		if (!topic) throw new ServiceError("TOPIC_NOT_FOUND");

		const resources = includeResources
			? toResourceResponseList(this.resourceRepo.findByTopicId(id))
			: null;

		const topicResponse = toTopicResponse(topic, resources, includeChildren);

		if (includeParent && topic.parentTopicId) {
			const parent = this.topicRepo.findById(topic.parentTopicId);
			if (parent) topicResponse.parent = toTopicResponse(parent, null, false);
		}

		return topicResponse;
	}

	deleteTopicById(id: string): void {
		const topic = this.topicRepo.findById(id);
		if (!topic) throw new ServiceError("TOPIC_NOT_FOUND");

		this.topicRepo.deleteById(id);
	}

	getTopicByVersion(topicKey: string, version: number): Topic {
		const topic = this.topicRepo.findByTopicKeyAndVersion(topicKey, version);
		if (!topic) throw new ServiceError("TOPIC_VERSION_NOT_FOUND");
		return topic;
	}

	async findTreeById(
		rootId: string,
		startId?: string,
		endId?: string,
	): Promise<TopicPathResponse> {
		const tree = this.topicRepo.findTreeIdsById(rootId);

		if (!tree)
			return {
				topicTree: { id: rootId, children: [] },
				message: `Tree with rootId ${rootId} not found`,
			};

		if (!startId || !endId) return { topicTree: tree };

		const pathResult = findShortestPath(tree, startId, endId);

		return {
			topicTree: tree,
			...pathResult,
		};
	}
}
