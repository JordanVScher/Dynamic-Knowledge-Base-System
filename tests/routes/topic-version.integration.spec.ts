import express, { json } from "express";
import request from "supertest";
import { SQLiteConnection } from "../../src/config/db/SQLiteConnection";
import { TopicRepository } from "../../src/repositories/Topic.repository";
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { TopicService } from "../../src/services/topic.service";
import { TopicController } from "../../src/controllers/topic.controller";

describe("GET /topics/key/:topicKey/version/:version integration", () => {
  let app: express.Express;
  let db: SQLiteConnection;
  let topicRepo: TopicRepository;
  let resourceRepo: ResourceRepository;
  let topicService: TopicService;
  let topicController: TopicController;

  jest.spyOn(console, "error").mockImplementation(() => {});

  beforeEach(() => {
    db = new SQLiteConnection(":memory:");
    resourceRepo = new ResourceRepository(db);
    topicRepo = new TopicRepository(db, resourceRepo);
    topicService = new TopicService(topicRepo, resourceRepo);
    topicController = new TopicController(topicService);

    // Create tables
    db.prepare(`
      CREATE TABLE topics (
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
      CREATE TABLE resources (
        id TEXT PRIMARY KEY,
        topicId TEXT,
        name TEXT
      )
    `).run();

    // Setup express app
    app = express();
    app.use(json());

    // Mount the route with new endpoint
    app.get(
      "/key/:topicKey/version/:version",
      (req, res) => topicController.getTopicByVersion(req, res)
    );
  });

  it("should return the topic for the given key and version", async () => {
    const topicId = "11111111-1111-1111-1111-111111111111";
    const topicKey = "aaaa1111-aaaa-1111-aaaa-111111111111";

    // Insert topic
    db.prepare(`
      INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      topicId,
      topicKey,
      "Programming",
      "All about programming languages",
      1,
      null,
      new Date().toISOString(),
      new Date().toISOString()
    );

    const res = await request(app).get(`/key/${topicKey}/version/1`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: topicId,
      topicKey,
      name: "Programming",
      content: "All about programming languages",
      version: 1,
      parentTopicId: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });
  });

  it("should return 404 if topic not found", async () => {
    const res = await request(app).get("/key/nonexistent-topic/version/99");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "TOPIC_VERSION_NOT_FOUND" });
  });
});
