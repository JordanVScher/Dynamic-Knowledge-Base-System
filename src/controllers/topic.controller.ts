// src/controllers/topic.controller.ts
import type { Request, Response } from "express";
import { sendError } from "../helpers/errorHandler";
import { ErrorTypes } from "../responses/ErrorTypes";
import { Messages } from "../responses/Messages";
import type { TopicTreeNode } from "../responses/TopicTreeNode";
import type { TopicService } from "../services/topic.service";

export class TopicController {
	constructor(private readonly topicService: TopicService) {}

	createTopic = (req: Request, res: Response) => {
		try {
			const result = this.topicService.createTopic(req.body);
			return res.status(201).json(result);
		} catch (err: any) {
			console.error(err);
			if (err.message === "TOPIC_CREATE_FAILURE")
				return res.status(400).json({ error: ErrorTypes.TOPIC_CREATE_FAILURE });
			return res.status(500).json({ error: ErrorTypes.INTERNAL_SERVER_ERROR });
		}
	};

	updateTopic = (req: Request, res: Response) => {
		try {
			const result = this.topicService.updateTopic(req.params.id, req.body);
			return res.json(result);
		} catch (err: any) {
			console.error(err);
			if (err.message === "TOPIC_NOT_FOUND")
				return res.status(404).json({ error: ErrorTypes.TOPIC_NOT_FOUND });
			if (err.message === "TOPIC_UPDATE_FAILURE")
				return res.status(400).json({ error: ErrorTypes.TOPIC_UPDATE_FAILURE });
			return res.status(500).json({ error: ErrorTypes.INTERNAL_SERVER_ERROR });
		}
	};

	getTopicById = (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const { includeChildren, includeParent, includeResources } = req.query;

			const result = this.topicService.getTopicById(
				id,
				includeChildren === "true",
				includeParent === "true",
				includeResources === "true",
			);

			return res.json(result);
		} catch (err: any) {
			console.error(err);
			if (err.message === "TOPIC_NOT_FOUND")
				return res.status(404).json({ error: ErrorTypes.TOPIC_NOT_FOUND });
			return res.status(500).json({ error: ErrorTypes.INTERNAL_SERVER_ERROR });
		}
	};

	deleteTopicById = (req: Request, res: Response) => {
		try {
			this.topicService.deleteTopicById(req.params.id);
			return res.json({ message: Messages.TOPIC_DELETED_SUCCESS });
		} catch (err: any) {
			console.error(err);
			if (err.message === "TOPIC_NOT_FOUND")
				return res.status(404).json({ error: ErrorTypes.TOPIC_NOT_FOUND });
			return res.status(500).json({ error: ErrorTypes.INTERNAL_SERVER_ERROR });
		}
	};

	getTopicByVersion = (req: Request, res: Response) => {
		try {
			const { topicKey, version } = req.params;
			const topic = this.topicService.getTopicByVersion(
				topicKey,
				parseInt(version, 10),
			);
			return res.json(topic);
		} catch (err: any) {
			console.error(err);
			if (err.message === "TOPIC_VERSION_NOT_FOUND")
				return res.status(404).json({ error: "TOPIC_VERSION_NOT_FOUND" });
			return res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
		}
	};

	getTopicTree = async (req: Request, res: Response) => {
		try {
			const { id } = req.params;
			const { startId, endId } = req.query;

			const result = await this.topicService.findTreeById(
				id,
				startId as string | undefined,
				endId as string | undefined,
			);

			return res.json(result);
		} catch (err: any) {
			console.error(err);
			if (err.message === "TOPIC_NOT_FOUND") {
				return res.status(404).json({ error: "TOPIC_NOT_FOUND" });
			}
			return res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
		}
	};
}
