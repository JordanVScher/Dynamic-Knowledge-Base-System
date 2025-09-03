import { Router } from "express";
import { TopicController } from "../controllers/topic.controller";

const router = Router();
const controller = new TopicController();

router.get("/:id", controller.getTopicById);

export default router;
