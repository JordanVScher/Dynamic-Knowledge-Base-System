import { Router } from "express";
import { container } from "tsyringe";
import { TopicController } from "../controllers/topic.controller";
import { authorize } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate-body.middleware";
import { validateQuery } from "../middlewares/validate-query.middleware";
import { TopicTreeQuerySchema } from "../validators/path.validator";
import {
	CreateTopicRequestSchema,
	TopicUpdateSchema,
} from "../validators/topic.validator";

const router = Router();

const controller = container.resolve(TopicController);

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

router.get(
	"/tree/:id",
	authorize("view"),
	validateQuery(TopicTreeQuerySchema),
	controller.getTopicTree,
);

router.get(
	"/key/:topicKey/version/:version",
	authorize("view"),
	controller.getTopicByVersion,
);
export default router;
