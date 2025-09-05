// tests/routes/topic-tree.integration.spec.ts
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

  const ROOT_ID = randomUUID();
  const JS_ID = randomUUID();
  const PY_ID = randomUUID();
  const NODE_ID = randomUUID();
  const REACT_ID = randomUUID();
  const DJANGO_ID = randomUUID();
  const FLASK_ID = randomUUID();

  beforeEach(() => {
    app = express();
    app.use(json());

    db = new SQLiteConnection(":memory:");
    resourceRepo = new ResourceRepository(db);
    topicRepo = new TopicRepository(db, resourceRepo);
    topicService = new TopicService(topicRepo, resourceRepo);
    topicController = new TopicController(topicService);

    // Register route
    app.get("/topics/tree/:id", (req, res) => topicController.getTopicTree(req, res));

    // Create tables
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

    db.prepare("DELETE FROM topics").run();

    // Insert 3-level tree
    db.prepare(`
      INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
      (?, ?, 'Programming', 'All about programming languages', 1, NULL, datetime('now'), datetime('now')),
      (?, ?, 'JavaScript', 'JS language and frameworks', 1, ?, datetime('now'), datetime('now')),
      (?, ?, 'Python', 'Python language and frameworks', 1, ?, datetime('now'), datetime('now')),
      (?, ?, 'Node.js', 'Node.js runtime', 1, ?, datetime('now'), datetime('now')),
      (?, ?, 'React', 'React library', 1, ?, datetime('now'), datetime('now')),
      (?, ?, 'Django', 'Django web framework', 1, ?, datetime('now'), datetime('now')),
      (?, ?, 'Flask', 'Flask micro framework', 1, ?, datetime('now'), datetime('now'))
    `).run(
      ROOT_ID, randomUUID(),            
      JS_ID, randomUUID(), ROOT_ID,     
      PY_ID, randomUUID(), ROOT_ID,     
      NODE_ID, randomUUID(), JS_ID,     
      REACT_ID, randomUUID(), JS_ID,    
      DJANGO_ID, randomUUID(), PY_ID,   
      FLASK_ID, randomUUID(), PY_ID     
    );
  });

  it("should return the full topic tree recursively", async () => {
    const res = await request(app).get(`/topics/tree/${ROOT_ID}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(ROOT_ID);
    expect(res.body.children).toHaveLength(2); // JavaScript & Python
    const jsNode = res.body.children.find((c: any) => c.name === "JavaScript");
    expect(jsNode.children).toHaveLength(2); // Node.js & React
    const pyNode = res.body.children.find((c: any) => c.name === "Python");
    expect(pyNode.children).toHaveLength(2); // Django & Flask
  });

  it("should return 404 if topic not found", async () => {
    const res = await request(app).get(`/topics/tree/${randomUUID()}`);
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "TOPIC_NOT_FOUND" });
  });
});
