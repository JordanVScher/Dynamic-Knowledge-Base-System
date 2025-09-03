import type { Request, Response } from "express";
import { SQLiteConnection } from "../config/db/SQLiteConnection";
import { ResourceRepository } from "../repositories/Resource.repository";
import { TopicRepository } from "../repositories/Topic.repository";

const db = new SQLiteConnection();
const topicRepo = new TopicRepository(db);
const resourceRepo = new ResourceRepository(db);

export class TopicController {
	getTopicById = (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const { includeChildren, includeParent, includeResources } = req.query;

			const topic = topicRepo.findById(id);
			if (!topic) {
				return res.status(404).json({ message: "Topic not found" });
			}

			const response: any = { ...topic };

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
			return res.status(500).json({ message: "Internal server error" });
		}
	};
}
