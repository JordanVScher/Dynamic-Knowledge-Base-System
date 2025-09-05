import type { Request, Response } from "express";
import { sendError } from "../helpers/errorHandler";
import { ErrorTypes } from "../responses/error-types";
import { Messages } from "../responses/messages";
import type { TopicService } from "../services/topic.service";
import { ServiceError } from "../services/topic.service";

export class TopicController {
	constructor(private readonly topicService: TopicService) {}

	createTopic = (req: Request, res: Response) => {
		try {
			const result = this.topicService.createTopic(req.body);
			return res.status(201).json(result);
		} catch (err: any) {
			console.error(err);
			if (err instanceof ServiceError) {
				return sendError(res, ErrorTypes[err.errorType]);
			}
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};

	updateTopic = (req: Request, res: Response) => {
		try {
			const result = this.topicService.updateTopic(req.params.id, req.body);
			return res.json(result);
		} catch (err: any) {
			console.error(err);
			if (err instanceof ServiceError) {
				return sendError(res, ErrorTypes[err.errorType]);
			}
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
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
			if (err instanceof ServiceError) {
				return sendError(res, ErrorTypes[err.errorType]);
			}
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};

	deleteTopicById = (req: Request, res: Response) => {
		try {
			this.topicService.deleteTopicById(req.params.id);
			return res.json({ message: Messages.TOPIC_DELETED_SUCCESS });
		} catch (err: any) {
			console.error(err);
			if (err instanceof ServiceError) {
				return sendError(res, ErrorTypes[err.errorType]);
			}
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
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
			if (err instanceof ServiceError) {
				return sendError(res, ErrorTypes[err.errorType]);
			}
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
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
			if (err instanceof ServiceError) {
				return sendError(res, ErrorTypes[err.errorType]);
			}
			return sendError(res, ErrorTypes.INTERNAL_SERVER_ERROR);
		}
	};
}
