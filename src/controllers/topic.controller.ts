import type { Request, Response } from "express";
import type { ITopicRepository } from "../repositories/ITopicRepository";

export class TopicController {
	private topicRepo: ITopicRepository;

	constructor(topicRepo: ITopicRepository) {
		this.topicRepo = topicRepo;
	}

	getTopicById = (req: Request, res: Response) => {
		const id = req.params.id;

		const topic = this.topicRepo.findById(id);

		if (!topic) {
			return res.status(404).json({ message: "Topic not found" });
		}

		res.json(topic);
	};
}
