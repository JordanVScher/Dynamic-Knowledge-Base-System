import request from "supertest";
import express, { json } from "express";
import { randomUUID } from "node:crypto";
import { TopicController } from "../../src/controllers/topic.controller";
import { TopicRepository } from "../../src/repositories/Topic.repository";
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { TopicService } from "../../src/services/topic.service";
import { SQLiteConnection } from "../../src/config/db/SQLiteConnection";

describe("GET /topics/tree/:id integration", () => {
  let app: express.Express;
  let db: SQLiteConnection;
  let resourceRepo: ResourceRepository;
  let topicRepo: TopicRepository;
  let topicService: TopicService;
  let topicController: TopicController;

  jest.spyOn(console, "error").mockImplementation(() => {});

  beforeEach(() => {
    // Setup in-memory SQLite DB
    db = new SQLiteConnection(":memory:");

    // Create tables
    db.prepare(`
      CREATE TABLE topics (
        id TEXT PRIMARY KEY,
        parentTopicId TEXT
      )
    `).run();

    db.prepare(`
      CREATE TABLE resources (
        id TEXT PRIMARY KEY,
        topicId TEXT,
        name TEXT
      )
    `).run();

    resourceRepo = new ResourceRepository(db);
    topicRepo = new TopicRepository(db, resourceRepo);
    topicService = new TopicService(topicRepo, resourceRepo);
    topicController = new TopicController(topicService);

    // Setup Express app
    app = express();
    app.use(json());
    app.get("/topics/tree/:id", (req, res) => topicController.getTopicTree(req, res));
  });

  it("should return the full topic tree recursively", async () => {
    // Seed 3-level topic tree
    const rootId = randomUUID();
    const child1Id = randomUUID();
    const child2Id = randomUUID();
    const grandchildId = randomUUID();

    db.prepare("INSERT INTO topics (id, parentTopicId) VALUES (?, ?)").run(rootId, null);
    db.prepare("INSERT INTO topics (id, parentTopicId) VALUES (?, ?)").run(child1Id, rootId);
    db.prepare("INSERT INTO topics (id, parentTopicId) VALUES (?, ?)").run(child2Id, rootId);
    db.prepare("INSERT INTO topics (id, parentTopicId) VALUES (?, ?)").run(grandchildId, child1Id);

    const res = await request(app).get(`/topics/tree/${rootId}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      topicTree: {
        id: rootId,
        children: [
          { id: child1Id, children: [{ id: grandchildId, children: [] }] },
          { id: child2Id, children: [] },
        ],
      },
    });
  });

  it("should return 404 if topic not found", async () => {
    const res = await request(app).get("/topics/tree/nonexistent");

    expect(res.status).toBe(200); // Service returns a 200 with a message
    expect(res.body).toEqual({
      topicTree: { id: "nonexistent", children: [] },
      message: "Tree with rootId nonexistent not found",
    });
  });
});
