import { ResourceType } from "./enum/resource-type.enum";
import type { IResource } from "./IResource";

export class Resource implements IResource {
	public readonly id: string;
	public topicId: string;
	public url: string;
	public description?: string;
	public type: ResourceType;
	public readonly createdAt: Date;
	public updatedAt?: Date;

	constructor(params: {
		id: string;
		topicId: string;
		url: string;
		description?: string;
		type: ResourceType;
		createdAt?: Date;
		updatedAt?: Date;
	}) {
		this.id = params.id;
		this.topicId = params.topicId;
		this.url = params.url;
		this.description = params.description;
		this.type = params.type;
		this.createdAt = params.createdAt ?? new Date();
		this.updatedAt = params.updatedAt;
	}

	isVideo(): boolean {
		return this.type === ResourceType.VIDEO;
	}

	isArticle(): boolean {
		return this.type === ResourceType.ARTICLE;
	}

	isPdf(): boolean {
		return this.type === ResourceType.PDF;
	}
}
