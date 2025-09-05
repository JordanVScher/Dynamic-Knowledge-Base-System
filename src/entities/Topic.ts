import type { ITopic } from "./ITopic";

export class Topic implements ITopic {
	public readonly id: string;
	public topicKey: string;
	public name: string;
	public content?: string;
	public version: number;
	public parentTopicId?: string | null;
	public readonly createdAt: Date;
	public updatedAt?: Date;
	public children: ITopic[] = [];

	constructor(params: {
		id: string;
		topicKey: string;
		name: string;
		content?: string;
		version?: number;
		parentTopicId?: string | null;
		createdAt?: Date;
		updatedAt?: Date;
    children?: Topic[];
	}) {
		this.id = params.id;
		this.topicKey = params.topicKey;
		this.name = params.name;
		this.content = params.content;
		this.version = params.version ?? 1;
		this.parentTopicId = params.parentTopicId ?? null;
		this.createdAt = params.createdAt ?? new Date();
		this.updatedAt = params.updatedAt;
    this.children = params.children ?? [];
	}

	// Composite methods
	addChild(child: ITopic): void {
		this.children.push(child);
	}

	removeChild(childId: string): void {
		this.children = this.children.filter((c) => c.id !== childId);
	}

	isRoot(): boolean {
		return !this.parentTopicId;
	}

	hasParent(): boolean {
		return !!this.parentTopicId;
	}
}
