// tests/routes/topic.delete.routes.int.spec.ts
import request from "supertest";
import express, { json } from "express";
import { randomUUID } from "node:crypto";
import { TopicController } from "../../src/controllers/topic.controller";
import { TopicRepository } from "../../src/repositories/Topic.repository";
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { TopicService } from "../../src/services/topic.service";
import { Topic } from "../../src/entities/Topic";
import { Resource } from "../../src/entities/Resource";
import { ResourceType } from "../../src/entities/enum/ResourceType";
import { SQLiteConnection } from "../../src/config/db/SQLiteConnection";

describe("DELETE /topic/:id integration", () => {
  let app: express.Express;
  let db: SQLiteConnection;
  let resourceRepo: ResourceRepository;
  let topicRepo: TopicRepository;
  let topicService: TopicService;
  let topicController: TopicController;

  jest.spyOn(console, "error").mockImplementation(() => {});


  beforeEach(() => {
    db = new SQLiteConnection(":memory:");
    resourceRepo = new ResourceRepository(db);
    topicRepo = new TopicRepository(db, resourceRepo);
    topicService = new TopicService(topicRepo, resourceRepo);
    topicController = new TopicController(topicService);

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

    app = express();
    app.use(json());
    app.delete("/topic/:id", topicController.deleteTopicById);
  });

  afterEach(() => {
    db.prepare("DROP TABLE IF EXISTS topics").run();
    db.prepare("DROP TABLE IF EXISTS resources").run();
  });

  it("should delete a topic successfully", async () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key-delete-1",
      name: "Topic to Delete",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(topic);

    const res = await request(app).delete(`/topic/${topic.id}`);
    expect(res.status).toBe(200);

    // Verify topic is actually deleted
    const fetched = topicRepo.findById(topic.id);
    expect(fetched).toBeNull();
  });

  it("should return 404 if topic does not exist", async () => {
    const res = await request(app).delete(`/topic/${randomUUID()}`);
    expect(res.status).toBe(404);
  });

  it("should delete topic and its resources", async () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key-delete-2",
      name: "Topic with Resources",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(topic);

    const resource1 = new Resource({
      id: randomUUID(),
      topicId: topic.id,
      url: "http://example.com/1.mp4",
      type: ResourceType.VIDEO,
    });
    const resource2 = new Resource({
      id: randomUUID(),
      topicId: topic.id,
      url: "http://example.com/2.pdf",
      type: ResourceType.PDF,
    });
    resourceRepo.createMany([resource1, resource2]);

    const res = await request(app).delete(`/topic/${topic.id}`);
    expect(res.status).toBe(200);

    // Verify resources are deleted
    const resources = resourceRepo.findByTopicId(topic.id);
    expect(resources).toHaveLength(0);
  });

  it("should not delete child topics automatically (only parentTopicId remains)", async () => {
    const parent = new Topic({
      id: randomUUID(),
      topicKey: "parent-delete",
      name: "Parent Topic",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(parent);

    const child = new Topic({
      id: randomUUID(),
      topicKey: "child-delete",
      name: "Child Topic",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });
    topicRepo.create(child);

    const res = await request(app).delete(`/topic/${parent.id}`);
    expect(res.status).toBe(200);

    // Child should still exist but parentTopicId remains as is
    const fetchedChild = topicRepo.findById(child.id);
    expect(fetchedChild).toBeDefined();
    expect(fetchedChild?.parentTopicId).toBe(parent.id);
  });
});
