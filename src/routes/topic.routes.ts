import { Router } from "express";
import { TopicController } from "../controllers/topic.controller";

const router = Router();
const controller = new TopicController();

router.post("", controller.createTopic);
router.put("/:id", controller.updateTopic);
router.get("/:id", controller.getTopicById);
router.delete("/:id", controller.deleteTopicById);

export default router;
