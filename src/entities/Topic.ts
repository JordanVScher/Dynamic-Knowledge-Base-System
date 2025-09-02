import type { ITopic } from "./ITopic";

export class Topic implements ITopic {
	public readonly id: string;
	public name: string;
	public content?: string;
	public version: number;
	public parentTopicId?: string | null;
	public readonly createdAt: Date;
	public updatedAt?: Date;

	constructor(params: {
		id: string;
		name: string;
		content?: string;
		version?: number;
		parentTopicId?: string | null;
		createdAt?: Date;
		updatedAt?: Date;
	}) {
		this.id = params.id;
		this.name = params.name;
		this.content = params.content;
		this.version = params.version ?? 1;
		this.parentTopicId = params.parentTopicId ?? null;
		this.createdAt = params.createdAt ?? new Date();
		this.updatedAt = params.updatedAt;
	}

	isRoot(): boolean {
		return !this.parentTopicId;
	}

	hasParent(): boolean {
		return !!this.parentTopicId;
	}
}
