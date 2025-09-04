import { Router } from "express";
import { TopicController } from "../controllers/topic.controller";
import { validateBody } from "../middlewares/validate-body.middleware";
import {
	CreateTopicRequestSchema,
	TopicUpdateSchema,
} from "../validators/topic.validator";

const router = Router();
const controller = new TopicController();

router.post(
	"/",
	validateBody(CreateTopicRequestSchema),
	controller.createTopic,
);
router.put("/:id", validateBody(TopicUpdateSchema), controller.updateTopic);
router.get("/:id", controller.getTopicById);
router.delete("/:id", controller.deleteTopicById);

export default router;
