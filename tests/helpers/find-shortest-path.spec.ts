import findShortestPathinTree from "../../src/helpers/find-shortest-path";
import type { TopicTreeNode } from "../../src/responses/TopicTreeNode";

describe("findShortestPathinTree", () => {
  let treeForTestingPurposes: TopicTreeNode;

  beforeEach(() => {
    treeForTestingPurposes = {
      id: "root-node",
      children: [
        { id: "child-one", children: [] },
        { id: "child-two", children: [
            { id: "grandchild-one", children: [] },
            { id: "grandchild-two", children: [] },
          ]
        },
      ],
    };
  });

  it("should find path from first child to deep grandchild node", () => {
    const startNodeId = "child-one";
    const endNodeId = "grandchild-two";

    const maybeResult = findShortestPathinTree(treeForTestingPurposes, startNodeId, endNodeId);

    const expectedPath = ["child-one", "root-node", "child-two", "grandchild-two"];

    const actualPath = maybeResult.shortest_path;

    expect(actualPath).toEqual(expectedPath);
    // double-checking
    expect(actualPath).not.toBeNull();
    expect(actualPath?.length).toBe(4);
  });

  it("should return message when start node does not exist in tree", () => {
    const startNodeId = "unknown-start";
    const endNodeId = "grandchild-two";

    const resultOfFunction = findShortestPathinTree(treeForTestingPurposes, startNodeId, endNodeId);

    const expectedMessage = `Could not locate the start node with id ${startNodeId}`;

    expect(resultOfFunction.message).toBe(expectedMessage);
    expect(resultOfFunction.shortest_path).toBeUndefined();
  });

  it("should return message when end node does not exist in tree", () => {
    const startNodeId = "child-one";
    const endNodeId = "unknown-end";

    const resultOfFunction = findShortestPathinTree(treeForTestingPurposes, startNodeId, endNodeId);

    const expectedMessage = `Could not locate the end node with id ${endNodeId}`;

    expect(resultOfFunction.message).toBe(expectedMessage);
    expect(resultOfFunction.shortest_path).toBeUndefined();
  });

  it("should return single node path if start and end are identical", () => {
    const startNodeId = "child-two";
    const endNodeId = "child-two";

    const resultOfFunction = findShortestPathinTree(treeForTestingPurposes, startNodeId, endNodeId);

    const onlyNode = ["child-two"];
    expect(resultOfFunction.shortest_path).toEqual(onlyNode);
    expect(resultOfFunction.message).toBeUndefined();
  });

  it("should handle tree with only root node", () => {
    const singleNodeTree: TopicTreeNode = { id: "lonely-root", children: [] };

    const startNodeId = "lonely-root";
    const endNodeId = "lonely-root";

    const result = findShortestPathinTree(singleNodeTree, startNodeId, endNodeId);

    expect(result.shortest_path).toEqual(["lonely-root"]);
  });

  it("should return message if start node not found in empty tree", () => {
    const emptyTree: TopicTreeNode = { id: "empty-root", children: [] };

    const result = findShortestPathinTree(emptyTree, "nonexistent-start", "empty-root");

    expect(result.message).toBe("Could not locate the start node with id nonexistent-start");
    expect(result.shortest_path).toBeUndefined();
  });

  it("should handle start node as root and end as leaf", () => {
    const startNodeId = "root-node";
    const endNodeId = "grandchild-two";

    const result = findShortestPathinTree(treeForTestingPurposes, startNodeId, endNodeId);

    // root-node -> child-two -> grandchild-two
    expect(result.shortest_path).toEqual(["root-node", "child-two", "grandchild-two"]);
  });

  it("should handle start node as leaf and end as root", () => {
    const startNodeId = "grandchild-one";
    const endNodeId = "root-node";

    const result = findShortestPathinTree(treeForTestingPurposes, startNodeId, endNodeId);

    // grandchild-one -> child-two -> root-node (or correct path depending on tree)
    expect(result.shortest_path).toEqual(["grandchild-one", "child-two", "root-node"]);
  });

  it("should handle multiple nested layers", () => {
    const multiLayerTree: TopicTreeNode = {
      id: "n1",
      children: [
        {
          id: "n2",
          children: [
            { id: "n3", children: [] },
            { id: "n4", children: [{ id: "n5", children: [] }] },
          ],
        },
      ],
    };

    const result = findShortestPathinTree(multiLayerTree, "n3", "n5");

    expect(result.shortest_path).toEqual(["n3", "n2", "n4", "n5"]);
  });

  it("should handle siblings with no children", () => {
    const siblingTree: TopicTreeNode = {
      id: "parent",
      children: [
        { id: "s1", children: [] },
        { id: "s2", children: [] },
      ],
    };

    const result = findShortestPathinTree(siblingTree, "s1", "s2");

    expect(result.shortest_path).toEqual(["s1", "parent", "s2"]);
  });
});
