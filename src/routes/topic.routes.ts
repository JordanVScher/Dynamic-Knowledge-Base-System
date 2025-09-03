import { Router } from "express";
import { TopicController } from "../controllers/topic.controller";

const router = Router();
const controller = new TopicController();

router.get("/:id", controller.getTopicById);
router.delete("/:id", controller.deleteTopicById);
router.post("", controller.createTopic);

export default router;
