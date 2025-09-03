import type { Request, Response } from "express";
import { SQLiteConnection } from "../config/db/SQLiteConnection";
import type { CreateTopicRequestDTO } from "../dtos/CreateTopicRequestDTO";
import { Topic } from "../entities/Topic";
import { buildResourceEntities } from "../factories/resource.factory";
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
			const {
				name,
				content,
				parentTopicId,
				resources = [],
			} = req.body as CreateTopicRequestDTO;

			if (!name)
				return res.status(400).json({ message: "Topic name is required" });

			if (resources.length > 10) {
				return res
					.status(400)
					.json({ message: "Cannot attach more than 10 resources" });
			}

			const topic = new Topic({
				id: crypto.randomUUID(),
				name,
				content,
				parentTopicId: parentTopicId ?? null,
			});

			const resourceEntities = buildResourceEntities(topic.id, resources ?? []);

			await topicRepo.create(topic, resourceEntities);

			const [createdTopic, createdResources] = await Promise.all([
				topicRepo.findById(topic.id),
				resourceRepo.findByTopicId(topic.id),
			]);

			if (!createdTopic) return sendError(res, ErrorTypes.TOPIC_CREATE_FAILURE);

			const response = toTopicResponseDTO(createdTopic, createdResources);
			return res.status(201).json(response);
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

			// Include children if requested
			if (includeChildren === "true") {
				response.children = topicRepo.findChildren(id);
			}

			// Include parent if requested
			if (includeParent === "true" && topic.parentTopicId) {
				response.parent = topicRepo.findById(topic.parentTopicId);
			}

			// Include resources if requested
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
			sendMessage(res, Messages.TOPIC_DELETED_SUCCESS);
		} catch (err) {
			console.error("Error deleting topic:", err);
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};
}
