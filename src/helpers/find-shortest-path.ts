import type {
	TopicPathResponse,
	TopicTreeNode,
} from "../responses/topic-tree-node";

const walkTreeToFindTarget = (
	currentNode: TopicTreeNode,
	targetNodeId: string,
	accumulatedPathArray: string[],
): string[] | null => {
	const newAccumulatedPath = [...accumulatedPathArray, currentNode.id];

	if (currentNode.id === targetNodeId) {
		return newAccumulatedPath;
	}

	for (
		let childIndex = 0;
		childIndex < currentNode.children.length;
		childIndex++
	) {
		const resultFromChild = walkTreeToFindTarget(
			currentNode.children[childIndex],
			targetNodeId,
			newAccumulatedPath,
		);
		if (resultFromChild !== null) {
			return resultFromChild;
		}
	}

	return null;
};

const findShortestPathinTree = (
	rootNodeOfTree: TopicTreeNode,
	startNodeId: string,
	endNodeId: string,
): Omit<TopicPathResponse, "topicTree"> => {
	const pathFromRootToStartNode = walkTreeToFindTarget(
		rootNodeOfTree,
		startNodeId,
		[],
	);
	if (!pathFromRootToStartNode) {
		return {
			message: `Could not locate the start node with id ${startNodeId}`,
		};
	}

	const pathFromRootToEndNode = walkTreeToFindTarget(
		rootNodeOfTree,
		endNodeId,
		[],
	);
	if (!pathFromRootToEndNode) {
		return { message: `Could not locate the end node with id ${endNodeId}` };
	}

	let sameIndexCounter = 0;
	while (
		sameIndexCounter < pathFromRootToStartNode.length &&
		sameIndexCounter < pathFromRootToEndNode.length &&
		pathFromRootToStartNode[sameIndexCounter] ===
			pathFromRootToEndNode[sameIndexCounter]
	) {
		sameIndexCounter++;
	}

	const pathGoingUp = pathFromRootToStartNode
		.slice(sameIndexCounter - 1)
		.reverse();
	const pathGoingDown = pathFromRootToEndNode.slice(sameIndexCounter);

	const finalShortestPath = [...pathGoingUp, ...pathGoingDown];

	return { shortest_path: finalShortestPath };
};

export default findShortestPathinTree;
