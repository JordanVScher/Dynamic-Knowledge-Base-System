import { createInMemoryDB } from "../utils/in-memory-db";
import { TopicRepository } from "../../src/repositories/Topic.repository";
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { Topic } from "../../src/entities/Topic";
import { Resource } from "../../src/entities/Resource";
import { ResourceType } from "../../src/entities/enum/ResourceType";

describe("TopicRepository", () => {
  let db: ReturnType<typeof createInMemoryDB>;
  let resourceRepo: ResourceRepository;
  let repo: TopicRepository;

  beforeEach(() => {
    db = createInMemoryDB();
    resourceRepo = new ResourceRepository(db);
    repo = new TopicRepository(db, resourceRepo);
  });

  it("should create a topic with resources", () => {
    const topic = new Topic({
      id: "t1",
      topicKey: "key1",
      name: "Topic 1",
      content: "Content 1",
      version: 1,
      parentTopicId: null,
      createdAt: new Date(),
    });

    const resource = new Resource({
      id: "r1",
      topicId: topic.id,
      url: "http://example.com",
      description: "desc",
      type: ResourceType.ARTICLE,
      createdAt: new Date(),
    });

    repo.create(topic, [resource]);

    const found = repo.findById(topic.id);
    expect(found).not.toBeNull();
    expect(found?.name).toBe("Topic 1");

    const resources = resourceRepo.findByTopicId(topic.id);
    expect(resources).toHaveLength(1);
    expect(resources[0].url).toBe("http://example.com");
  });

  it("should update topic and increment version", () => {
    const topic = new Topic({
      id: "t1",
      topicKey: "key1",
      name: "Topic 1",
      content: "Content 1",
      version: 1,
      parentTopicId: null,
      createdAt: new Date(),
    });

    repo.create(topic);

    topic.name = "Updated Topic 1";
    const updated = repo.update(topic);

    expect(updated.version).toBe(2);
    const found = repo.findById(topic.id);
    expect(found?.name).toBe("Updated Topic 1");
  });

  it("should find topic with children", () => {
    const parent = new Topic({
      id: "p1",
      topicKey: "key-parent",
      name: "Parent",
      content: "Parent Content",
      version: 1,
      parentTopicId: null,
      createdAt: new Date(),
    });

    const child = new Topic({
      id: "c1",
      topicKey: "key-child",
      name: "Child",
      content: "Child Content",
      version: 1,
      parentTopicId: "p1",
      createdAt: new Date(),
    });

    repo.create(parent);
    repo.create(child);

    const found = repo.findByIdWithChildren("p1");
    expect(found?.children).toHaveLength(1);
    expect(found?.children[0].name).toBe("Child");
  });

  it("should delete topic and its resources", () => {
    const topic = new Topic({
      id: "t1",
      topicKey: "key1",
      name: "Topic 1",
      content: "Content 1",
      version: 1,
      parentTopicId: null,
      createdAt: new Date(),
    });

    const resource = new Resource({
      id: "r1",
      topicId: topic.id,
      url: "http://example.com",
      description: "desc",
      type: ResourceType.ARTICLE,
      createdAt: new Date(),
    });

    repo.create(topic, [resource]);

    repo.deleteById(topic.id);

    const found = repo.findById(topic.id);
    expect(found).toBeNull();

    const resources = resourceRepo.findByTopicId(topic.id);
    expect(resources).toHaveLength(0);
  });
});
