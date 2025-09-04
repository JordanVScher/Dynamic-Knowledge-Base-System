import { Router } from "express";
import { TopicController } from "../controllers/topic.controller";
import { authorize } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate-body.middleware";
import {
	CreateTopicRequestSchema,
	TopicUpdateSchema,
} from "../validators/topic.validator";

const router = Router();
const controller = new TopicController();

router.post(
	"/",
	authorize("create"),
	validateBody(CreateTopicRequestSchema),
	controller.createTopic,
);
router.put(
	"/:id",
	authorize("edit"),
	validateBody(TopicUpdateSchema),
	controller.updateTopic,
);
router.get("/:id", authorize("view"), controller.getTopicById);
router.delete("/:id", authorize("delete"), controller.deleteTopicById);

export default router;
