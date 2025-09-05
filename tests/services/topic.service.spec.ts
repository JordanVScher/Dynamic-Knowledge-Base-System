// tests/services/topic.service.spec.ts
import { TopicService } from "../../src/services/topic.service";
import { Topic } from "../../src/entities/Topic";
import { Resource } from "../../src/entities/Resource";
import { ResourceType } from "../../src/entities/enum/ResourceType";

describe("TopicService", () => {
  let service: TopicService;
  let mockTopicRepo: any;
  let mockResourceRepo: any;

  beforeEach(() => {
    mockTopicRepo = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findByIdWithChildren: jest.fn(),
      deleteById: jest.fn(),
      findByTopicKeyAndVersion: jest.fn(),
      findTreeById: jest.fn(),
    };

    mockResourceRepo = {
      findByTopicId: jest.fn(),
      createMany: jest.fn(),
    };

    service = new TopicService(mockTopicRepo, mockResourceRepo);
  });

  describe("getTopicByVersion", () => {
    it("should return topic when found", () => {
      const topic = new Topic({
        id: "uuid-1",
        topicKey: "t1",
        name: "Topic 1",
        version: 2,
        createdAt: new Date(),
      });

      mockTopicRepo.findByTopicKeyAndVersion.mockReturnValue(topic);

      const result = service.getTopicByVersion("t1", 2);

      expect(mockTopicRepo.findByTopicKeyAndVersion).toHaveBeenCalledWith("t1", 2);
      expect(result).toBe(topic);
    });

    it("should throw TOPIC_VERSION_NOT_FOUND if topic not found", () => {
      mockTopicRepo.findByTopicKeyAndVersion.mockReturnValue(null);

      expect(() => service.getTopicByVersion("t1", 99)).toThrow("TOPIC_VERSION_NOT_FOUND");
      expect(mockTopicRepo.findByTopicKeyAndVersion).toHaveBeenCalledWith("t1", 99);
    });
  });

  describe("createTopic", () => {
    it("should create topic and return response", () => {
      const topic = new Topic({ id: "uuid", topicKey: "k1", name: "Test", createdAt: new Date() });
      mockTopicRepo.findByIdWithChildren.mockReturnValue(topic);
      mockResourceRepo.findByTopicId.mockReturnValue([]);

      const dto = { name: "Test" };
      const result = service.createTopic(dto as any);

      expect(mockTopicRepo.create).toHaveBeenCalled();
      expect(result.name).toBe("Test");
    });

    it("should throw TOPIC_CREATE_FAILURE if topic not returned after creation", () => {
      mockTopicRepo.findByIdWithChildren.mockReturnValue(null);
      mockResourceRepo.findByTopicId.mockReturnValue([]);

      expect(() => service.createTopic({ name: "Test" } as any)).toThrow("TOPIC_CREATE_FAILURE");
    });
  });

  describe("updateTopic", () => {
    it("should throw TOPIC_NOT_FOUND if topic does not exist", () => {
      mockTopicRepo.findById.mockReturnValue(null);
      expect(() => service.updateTopic("id1", {} as any)).toThrow("TOPIC_NOT_FOUND");
    });

    it("should throw TOPIC_UPDATE_FAILURE if update fails", () => {
      const topic = new Topic({ id: "uuid", topicKey: "k1", name: "Test", createdAt: new Date() });
      mockTopicRepo.findById.mockReturnValue(topic);
      mockTopicRepo.update.mockReturnValue(topic);
      mockTopicRepo.findByIdWithChildren.mockReturnValue(null);
      mockResourceRepo.findByTopicId.mockReturnValue([]);

      expect(() => service.updateTopic("id1", {} as any)).toThrow("TOPIC_UPDATE_FAILURE");
    });
  });

  describe("deleteTopicById", () => {
    it("should throw TOPIC_NOT_FOUND if topic does not exist", () => {
      mockTopicRepo.findById.mockReturnValue(null);
      expect(() => service.deleteTopicById("id1")).toThrow("TOPIC_NOT_FOUND");
    });

    it("should call deleteById if topic exists", () => {
      const topic = new Topic({ id: "uuid", topicKey: "k1", name: "Test", createdAt: new Date() });
      mockTopicRepo.findById.mockReturnValue(topic);

      service.deleteTopicById("id1");

      expect(mockTopicRepo.deleteById).toHaveBeenCalledWith("id1");
    });
  });

describe("getTopicTreeById", () => {
  it("should return topic response when topic exists", () => {
    const child = new Topic({ id: "c1", topicKey: "c1key", name: "Child", createdAt: new Date() });
    const parent = new Topic({ id: "p1", topicKey: "p1key", name: "Parent", createdAt: new Date() });
    parent.addChild(child);

    mockTopicRepo.findTreeById.mockReturnValue(parent);

    const result = service.getTopicTreeById("p1");

    expect(mockTopicRepo.findTreeById).toHaveBeenCalledWith("p1");
    expect(result.id).toBe(parent.id);
    expect(result.children).toHaveLength(1);
    expect(result.children?.[0].id).toBe(child.id);
  });

  it("should throw TOPIC_NOT_FOUND if topic does not exist", () => {
    mockTopicRepo.findTreeById.mockReturnValue(null);

    expect(() => service.getTopicTreeById("nonexistent")).toThrow("TOPIC_NOT_FOUND");
    expect(mockTopicRepo.findTreeById).toHaveBeenCalledWith("nonexistent");
  });
});
});
