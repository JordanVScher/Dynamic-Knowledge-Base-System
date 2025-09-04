// tests/ResourceRepository.spec.ts
import { createInMemoryDB} from "../utils/in-memory-db"
import { ResourceRepository } from "../../src/repositories/Resource.repository";
import { Resource } from "../../src/entities/Resource";
import { ResourceType } from "../../src/entities/enum/ResourceType";

describe("ResourceRepository", () => {
  let db: ReturnType<typeof createInMemoryDB>;
  let repo: ResourceRepository;

  beforeEach(() => {
    db = createInMemoryDB();
    repo = new ResourceRepository(db);
  });

  it("should create and find resources by topicId", () => {
    const resource = new Resource({
      id: "r1",
      topicId: "t1",
      url: "http://example.com",
      description: "desc",
      type: ResourceType.ARTICLE,
      createdAt: new Date(),
    });

    repo.createMany([resource]);

    const results = repo.findByTopicId("t1");
    expect(results).toHaveLength(1);
    expect(results[0].url).toBe("http://example.com");
  });

  it("should update resources", () => {
    const resource = new Resource({
      id: "r1",
      topicId: "t1",
      url: "http://updated.com",
      description: "updated",
      type: ResourceType.ARTICLE,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    repo.updateMany([resource]);

    const results = repo.findByTopicId("t1");
    expect(results[0].url).toBe("http://updated.com");
  });

  it("should delete resources by id", () => {
    repo.deleteById("r1");
    const results = repo.findByTopicId("t1");
    expect(results).toHaveLength(0);
  });
});
