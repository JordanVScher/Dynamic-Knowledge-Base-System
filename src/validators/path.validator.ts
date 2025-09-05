import { z } from "zod";

export const TopicTreeQuerySchema = z.object({
	startId: z.string().optional(),
	endId: z.string().optional(),
});

export type TopicTreeQueryDTO = z.infer<typeof TopicTreeQuerySchema>;
