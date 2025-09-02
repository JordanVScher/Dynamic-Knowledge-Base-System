import { Router } from "express";
import { db } from "../config/db/connection";
import { TopicController } from "../controllers/topic.controller";
import { TopicRepository } from "../repositories/TopicRepository";

const router = Router();
const topicRepo = new TopicRepository(db);
const controller = new TopicController(topicRepo);

router.get("/:id", controller.getTopicById);

export default router;
