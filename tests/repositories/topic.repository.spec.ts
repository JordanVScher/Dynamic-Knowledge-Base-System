import { createInMemoryDB } from "../utils/in-memory-db";
import { TopicRepository } from "../../src/repositories/Topic.repository";
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { Topic } from "../../src/entities/Topic";
import { Resource } from "../../src/entities/Resource";
import { ResourceType } from "../../src/entities/enum/ResourceType";
import { randomUUID } from "node:crypto";

describe("TopicRepository", () => {
  let db: ReturnType<typeof createInMemoryDB>;
  let resourceRepo: ResourceRepository;
  let repo: TopicRepository;

  beforeEach(() => {
    db = createInMemoryDB();
    resourceRepo = new ResourceRepository(db);
    repo = new TopicRepository(db, resourceRepo);

    db.prepare(`
      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        topicKey TEXT,
        name TEXT,
        content TEXT,
        version INTEGER,
        parentTopicId TEXT,
        createdAt TEXT,
        updatedAt TEXT
      )
    `).run();

    db.prepare(`
      CREATE TABLE IF NOT EXISTS resources (
        id TEXT PRIMARY KEY,
        topicId TEXT,
        url TEXT,
        description TEXT,
        type TEXT,
        createdAt TEXT,
        updatedAt TEXT
      )
    `).run();
  });

  afterEach(() => {
    db.prepare("DROP TABLE IF EXISTS topics").run();
    db.prepare("DROP TABLE IF EXISTS resources").run();
  });

  it("should create a topic", () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key1",
      name: "Topic 1",
      version: 1,
      createdAt: new Date(),
    });

    repo.create(topic);
    const fetched = repo.findById(topic.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.name).toBe("Topic 1");
  });

  it("should update a topic and create a new version", () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key2",
      name: "Original Name",
      version: 1,
      createdAt: new Date(),
    });

    repo.create(topic);

    const updatedTopic = new Topic({
      id: randomUUID(), // new ID for new version
      topicKey: topic.topicKey,
      name: "Updated Name",
      version: topic.version + 1,
      parentTopicId: topic.parentTopicId,
      createdAt: topic.createdAt,
      updatedAt: new Date(),
    });

    const result = repo.update(updatedTopic);

    expect(result.version).toBe(topic.version + 1);
    expect(repo.findById(topic.id)?.name).toBe("Original Name");
    expect(repo.findById(result.id)?.name).toBe("Updated Name");
  });

  it("should update topic and handle resources correctly", () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key3",
      name: "Topic with resources",
      version: 1,
      createdAt: new Date(),
    });

    repo.create(topic);

    const existingResource = new Resource({
      id: randomUUID(),
      topicId: topic.id,
      url: "http://example.com/old",
      type: ResourceType.ARTICLE,
      createdAt: new Date(),
    });

    resourceRepo.createMany([existingResource]);

    const updatedTopic = new Topic({
      id: randomUUID(), // new topic version
      topicKey: topic.topicKey,
      name: "Updated Topic Resources",
      version: topic.version + 1,
      parentTopicId: topic.parentTopicId,
      createdAt: topic.createdAt,
      updatedAt: new Date(),
    });

    const newResource = new Resource({
      id: randomUUID(),
      topicId: updatedTopic.id,
      url: "http://example.com/new",
      type: ResourceType.VIDEO,
      createdAt: new Date(),
    });

    const result = repo.update(updatedTopic, [
      new Resource({
        ...existingResource,
        id: randomUUID(),
        topicId: updatedTopic.id,
      }),
      newResource,
    ]);

    expect(result.version).toBe(topic.version + 1);
    const resources = resourceRepo.findByTopicId(result.id);
    expect(resources).toHaveLength(2);
    expect(resources.map((r) => r.url)).toEqual(
      expect.arrayContaining(["http://example.com/old", "http://example.com/new"]),
    );
  });

  it("should handle parent-child relationships", () => {
    const parent = new Topic({
      id: randomUUID(),
      topicKey: "parent-key",
      name: "Parent",
      version: 1,
      createdAt: new Date(),
    });
    const child = new Topic({
      id: randomUUID(),
      topicKey: "child-key",
      name: "Child",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });

    parent.addChild(child);

    repo.create(parent);
    repo.create(child);

    const fetchedParent = repo.findById(parent.id);
    const fetchedChild = repo.findById(child.id);

    if (fetchedParent) fetchedParent.addChild(fetchedChild!);

    expect(fetchedParent?.children).toHaveLength(1);
    expect(fetchedParent?.children[0].id).toBe(child.id);
    expect(fetchedChild?.parentTopicId).toBe(parent.id);
  });

  it("should delete topic by id", () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key4",
      name: "Topic to delete",
      version: 1,
      createdAt: new Date(),
    });

    repo.create(topic);
    repo.deleteById(topic.id);

    expect(repo.findById(topic.id)).toBeNull();
  });

  it("should fetch a specific topic version by topicKey and version", () => {
    const topicKey = "versioned-key";

    const topicV1 = new Topic({
      id: randomUUID(),
      topicKey,
      name: "Version 1",
      version: 1,
      createdAt: new Date(),
    });
    repo.create(topicV1);

    const topicV2 = new Topic({
      id: randomUUID(),
      topicKey,
      name: "Version 2",
      version: 2,
      createdAt: new Date(),
    });
    repo.update(topicV2);

    const fetchedV1 = repo.findByTopicKeyAndVersion(topicKey, 1);
    expect(fetchedV1).not.toBeNull();
    expect(fetchedV1?.name).toBe("Version 1");

    const fetchedV2 = repo.findByTopicKeyAndVersion(topicKey, 2);
    expect(fetchedV2).not.toBeNull();
    expect(fetchedV2?.name).toBe("Version 2");

    const fetchedV3 = repo.findByTopicKeyAndVersion(topicKey, 3);
    expect(fetchedV3).toBeNull();
  });

  // NEW TEST: recursive children fetch
  it("should fetch topic with all children recursively", () => {
    const parent = new Topic({
      id: randomUUID(),
      topicKey: "parent-key",
      name: "Parent Topic",
      version: 1,
      createdAt: new Date(),
    });

    const child1 = new Topic({
      id: randomUUID(),
      topicKey: "child1-key",
      name: "Child 1",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });

    const child2 = new Topic({
      id: randomUUID(),
      topicKey: "child2-key",
      name: "Child 2",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });

    const grandChild = new Topic({
      id: randomUUID(),
      topicKey: "grandchild-key",
      name: "Grandchild",
      version: 1,
      parentTopicId: child1.id,
      createdAt: new Date(),
    });

    repo.create(parent);
    repo.create(child1);
    repo.create(child2);
    repo.create(grandChild);

    const result = repo.getChildrenRecursive(parent.id);

    expect(result).not.toBeNull();
    expect(result?.children).toHaveLength(2);

    const child1Fetched = result?.children?.find((c) => c.id === child1.id);
    const child2Fetched = result?.children?.find((c) => c.id === child2.id);

    expect(child1Fetched?.children).toHaveLength(1);
    expect(child1Fetched?.children?.[0].id).toBe(grandChild.id);

    expect(child2Fetched?.children).toHaveLength(0);
  });
});
