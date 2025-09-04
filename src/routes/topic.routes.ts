import { Router } from "express";
import { TopicController } from "../controllers/topic.controller";
import { UserRole } from "../entities/enum/UserRole";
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
	authorize(UserRole.EDITOR, UserRole.ADMIN),
	validateBody(CreateTopicRequestSchema),
	controller.createTopic,
);
router.put(
	"/:id",
	authorize(UserRole.EDITOR, UserRole.ADMIN),
	validateBody(TopicUpdateSchema),
	controller.updateTopic,
);
router.get(
	"/:id",
	authorize(UserRole.VIEWER, UserRole.EDITOR, UserRole.ADMIN),
	controller.getTopicById,
);
router.delete("/:id", authorize(UserRole.ADMIN), controller.deleteTopicById);

export default router;
