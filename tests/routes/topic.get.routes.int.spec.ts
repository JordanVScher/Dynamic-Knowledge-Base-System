// tests/routes/topic.get.routes.int.spec.ts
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

describe("GET /topic/:id integration", () => {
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
    app.get("/topic/:id", topicController.getTopicById);
  });

  afterEach(() => {
    db.prepare("DROP TABLE IF EXISTS topics").run();
    db.prepare("DROP TABLE IF EXISTS resources").run();
  });

  it("should fetch a topic successfully", async () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key1",
      name: "Test Topic",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(topic);

    const res = await request(app).get(`/topic/${topic.id}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe("Test Topic");
    expect(res.body.id).toBe(topic.id);
  });

  it("should return 404 if topic not found", async () => {
    const res = await request(app).get(`/topic/${randomUUID()}`);
    expect(res.status).toBe(404);
  });

  it("should fetch topic with resources", async () => {
    const topic = new Topic({
      id: randomUUID(),
      topicKey: "key2",
      name: "Topic with Resources",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(topic);

    const resource = new Resource({
      id: randomUUID(),
      topicId: topic.id,
      url: "http://example.com/video.mp4",
      type: ResourceType.VIDEO,
      description: "Example video",
    });
    resourceRepo.createMany([resource]);

    const res = await request(app).get(`/topic/${topic.id}?includeResources=true`);
    expect(res.status).toBe(200);
    expect(res.body.resources).toHaveLength(1);
    expect(res.body.resources[0].id).toBe(resource.id);
  });

  it("should fetch topic with children", async () => {
    const parent = new Topic({
      id: randomUUID(),
      topicKey: "parentKey",
      name: "Parent Topic",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(parent);

    const child = new Topic({
      id: randomUUID(),
      topicKey: "childKey",
      name: "Child Topic",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });
    topicRepo.create(child);

    const res = await request(app).get(`/topic/${parent.id}?includeChildren=true`);
    expect(res.status).toBe(200);
    expect(res.body.children).toBeDefined();
    expect(res.body.children).toHaveLength(1);
    expect(res.body.children[0].id).toBe(child.id);
  });

  it("should fetch topic with parent info", async () => {
    const parent = new Topic({
      id: randomUUID(),
      topicKey: "parentKey2",
      name: "Parent Topic",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(parent);

    const child = new Topic({
      id: randomUUID(),
      topicKey: "childKey2",
      name: "Child Topic",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });
    topicRepo.create(child);

    const res = await request(app).get(`/topic/${child.id}?includeParent=true`);
    expect(res.status).toBe(200);
    expect(res.body.parentTopicId).toBeDefined();
    expect(res.body.parentTopicId).toBe(parent.id);
  });

  it("should fetch topic with children, parent, and resources combined", async () => {
    const parent = new Topic({
      id: randomUUID(),
      topicKey: "parentKey3",
      name: "Parent Combined",
      version: 1,
      createdAt: new Date(),
    });
    topicRepo.create(parent);

    const child = new Topic({
      id: randomUUID(),
      topicKey: "childKey3",
      name: "Child Combined",
      version: 1,
      parentTopicId: parent.id,
      createdAt: new Date(),
    });
    topicRepo.create(child);

    const resource = new Resource({
      id: randomUUID(),
      topicId: child.id,
      url: "http://example.com/article.pdf",
      type: ResourceType.PDF,
    });
    resourceRepo.createMany([resource]);

    const res = await request(app).get(
      `/topic/${child.id}?includeChildren=true&includeParent=true&includeResources=true`,
    );
    expect(res.status).toBe(200);
    expect(res.body.children).toBeDefined();
    expect(res.body.children).toHaveLength(0); // child has no children
    expect(res.body.parentTopicId).toBeDefined();
    expect(res.body.parentTopicId).toBe(parent.id);
    expect(res.body.resources).toBeDefined();
    expect(res.body.resources).toHaveLength(1);
    expect(res.body.resources[0].id).toBe(resource.id);
  });
});
