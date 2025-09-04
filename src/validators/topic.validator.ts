import { z } from "zod";
import { ResourceType } from "../entities/enum/ResourceType";

const ResourceSchema = z.object({
	url: z.url("Invalid URL"),
	description: z.string().optional(),
	type: z.enum(ResourceType),
});

export const CreateTopicRequestSchema = z.object({
	name: z.string().min(1, "Name is required"),
	content: z.string().optional(),
	parentTopicId: z.string().nullable().optional(),
	resources: z.array(ResourceSchema).optional(),
});

export type CreateTopicRequestDTO = z.infer<typeof CreateTopicRequestSchema>;

export const ResourceUpdateSchema = z.object({
	id: z.uuid(),
	url: z.url(),
	description: z.string().optional(),
	type: z.enum(ResourceType),
});

export const TopicUpdateSchema = z.object({
	name: z.string().optional(),
	content: z.string().optional(),
	parentTopicId: z.string().nullable().optional(),
	resources: z.array(ResourceUpdateSchema).max(10).optional(),
});

export type TopicUpdateDTO = z.infer<typeof TopicUpdateSchema>;
