import type { Request, Response } from "express";
import { SQLiteConnection } from "../config/db/SQLiteConnection";
import type { CreateTopicRequestDTO } from "../dtos/CreateTopicRequestDTO";
import type { TopicUpdateDTO } from "../dtos/topic-update.dto";
import type { Resource } from "../entities/Resource";
import {
	bulkCreateResources,
	bulkUpdateResources,
} from "../factories/resource.factory";
import { createTopic, updateTopic } from "../factories/topic.facotry";
import { sendError } from "../helpers/errorHandler";
import { sendMessage } from "../helpers/messageHandler";
import { toTopicResponseDTO } from "../mappers/topic.mapper";
import { ResourceRepository } from "../repositories/Resource.repository";
import { TopicRepository } from "../repositories/Topic.repository";
import { ErrorTypes } from "../responses/ErrorTypes";
import { Messages } from "../responses/Messages";
import type { TopicResponse } from "../responses/TopicResponse";

const db = new SQLiteConnection();
const resourceRepo = new ResourceRepository(db);
const topicRepo = new TopicRepository(db, resourceRepo);

export class TopicController {
	createTopic = async (req: Request, res: Response) => {
		try {
			const body: CreateTopicRequestDTO = req.body;
			const topic = createTopic({
				name: body.name,
				content: body.content,
				parentTopicId: body.parentTopicId,
			});

			const resourceEntities = bulkCreateResources(
				body.resources ?? [],
				topic.id,
			);

			topicRepo.create(topic, resourceEntities);

			const [createdTopic, createdResources] = await Promise.all([
				topicRepo.findById(topic.id),
				resourceRepo.findByTopicId(topic.id),
			]);

			if (!createdTopic) {
				return sendError(res, ErrorTypes.TOPIC_CREATE_FAILURE);
			}

			const response = toTopicResponseDTO(createdTopic, createdResources);
			return res.status(201).json(response);
		} catch (err) {
			console.error(err);
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};

	updateTopic = async (req: Request, res: Response) => {
		try {
			const topicId = req.params.id;
			const body: TopicUpdateDTO = req.body;

			const topic = topicRepo.findById(topicId);
			if (!topic) return res.status(404).json({ message: "Topic not found" });

			updateTopic(topic, body);

			let resourceEntities: Resource[] = [];
			if (body.resources?.length) {
				const existingResources = resourceRepo.findByTopicId(topicId);

				const updates = body.resources.map((r) => {
					const existing = existingResources.find((er) => er.id === r.id);
					if (!existing)
						throw new Error(
							`Resource ${r.id} does not exist or belong to topic ${topicId}`,
						);
					return { existing, ...r };
				});

				resourceEntities = bulkUpdateResources(updates);
			}

			topicRepo.update(topic, resourceEntities);

			const [updatedTopic, updatedResources] = await Promise.all([
				topicRepo.findById(topicId),
				resourceRepo.findByTopicId(topicId),
			]);

			if (!updatedTopic) {
				return sendError(res, ErrorTypes.TOPIC_UPDATE_FAILURE);
			}

			return res.json(toTopicResponseDTO(updatedTopic, updatedResources));
		} catch (err) {
			console.error(err);
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};

	getTopicById = (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const { includeChildren, includeParent, includeResources } = req.query;

			const topic = topicRepo.findById(id);
			if (!topic) {
				return sendError(res, ErrorTypes.TOPIC_NOT_FOUND);
			}

			const response: TopicResponse = { ...topic };

			if (includeChildren === "true") {
				response.children = topicRepo.findChildren(id);
			}

			if (includeParent === "true" && topic.parentTopicId) {
				response.parent = topicRepo.findById(topic.parentTopicId);
			}

			if (includeResources === "true") {
				response.resources = resourceRepo.findByTopicId(id);
			}

			return res.json(response);
		} catch (error) {
			console.error("Error fetching topic:", error);
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};

	deleteTopicById = (req: Request, res: Response) => {
		const { id } = req.params;
		const topic = topicRepo.findById(id);

		if (!topic) {
			return sendError(res, ErrorTypes.TOPIC_NOT_FOUND);
		}

		try {
			topicRepo.deleteById(id);
			return sendMessage(res, Messages.TOPIC_DELETED_SUCCESS);
		} catch (err) {
			console.error("Error deleting topic:", err);
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};
}
