export interface TopicTreeNode {
	id: string;
	children: TopicTreeNode[];
}

export interface TopicPathResponse {
	topicTree: TopicTreeNode;
	shortest_path?: string[];
	message?: string;
}
