// tests/routes/topic.post.routes.int.spec.ts
import request from "supertest";
import express, { json } from "express";
import { randomUUID } from "node:crypto";
import { TopicController } from "../../src/controllers/topic.controller";
import { TopicRepository } from "../../src/repositories/Topic.repository";
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { TopicService } from "../../src/services/topic.service";
import { SQLiteConnection } from "../../src/config/db/SQLiteConnection";
import { ResourceType } from "../../src/entities/enum/ResourceType";

describe("POST /topic integration", () => {
  let app: express.Express;
  let db: SQLiteConnection;
  let resourceRepo: ResourceRepository;
  let topicRepo: TopicRepository;
  let topicService: TopicService;
  let topicController: TopicController;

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
    app.post("/topic", topicController.createTopic);
  });

  afterEach(() => {
    db.prepare("DROP TABLE IF EXISTS topics").run();
    db.prepare("DROP TABLE IF EXISTS resources").run();
  });

  it("should create a standalone topic with resources", async () => {
    const res = await request(app).post("/topic").send({
      name: "Standalone Topic",
      content: "Some content",
      resources: [
        { url: "http://example.com/1.mp4", type: ResourceType.VIDEO },
        { url: "http://example.com/2.pdf", type: ResourceType.PDF },
      ],
    });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe("Standalone Topic");
    expect(res.body.resources).toHaveLength(2);

    const topicId = res.body.id;
    const storedResources = resourceRepo.findByTopicId(topicId);
    expect(storedResources).toHaveLength(2);
    expect(storedResources.map((r) => r.url)).toEqual(
      expect.arrayContaining(["http://example.com/1.mp4", "http://example.com/2.pdf"])
    );
  });

  it("should create a child topic with parent and its own resources", async () => {
    // Create parent topic first
    const parentRes = await request(app).post("/topic").send({
      name: "Parent Topic",
      content: "Parent content",
    });

    const parentId = parentRes.body.id;

    const childRes = await request(app).post("/topic").send({
      name: "Child Topic",
      parentTopicId: parentId,
      resources: [{ url: "http://example.com/child.mp4", type: ResourceType.VIDEO }],
    });

    expect(childRes.status).toBe(201);
    expect(childRes.body.name).toBe("Child Topic");
    expect(childRes.body.resources).toHaveLength(1);

    const childId = childRes.body.id;
    const storedChild = topicRepo.findById(childId);
    expect(storedChild).toBeDefined();
    expect(storedChild?.parentTopicId).toBe(parentId);

    const storedResources = resourceRepo.findByTopicId(childId);
    expect(storedResources).toHaveLength(1);
    expect(storedResources[0].url).toBe("http://example.com/child.mp4");
  });
});
