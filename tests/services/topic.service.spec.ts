import { TopicService, ServiceError } from "../../src/services/topic.service";
import { Topic } from "../../src/entities/Topic";
import findShortestPath from "../../src/helpers/find-shortest-path";

jest.mock("../../src/helpers/find-shortest-path", () => ({
  __esModule: true,
  default: jest.fn(),
}));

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
      findTreeIdsById: jest.fn(),
    };

    mockResourceRepo = {
      findByTopicId: jest.fn(),
      createMany: jest.fn(),
    };

    service = new TopicService(mockTopicRepo, mockResourceRepo);
  });

  describe("getTopicByVersion", () => {
    it("returns topic when found", () => {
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

    it("throws ServiceError if topic not found", () => {
      mockTopicRepo.findByTopicKeyAndVersion.mockReturnValue(null);

      expect(() => service.getTopicByVersion("t1", 99)).toThrow(ServiceError);
    });
  });

  describe("createTopic", () => {
    it("creates topic and returns response", () => {
      const topic = new Topic({ id: "uuid", topicKey: "k1", name: "Test", createdAt: new Date() });
      mockTopicRepo.findByIdWithChildren.mockReturnValue(topic);
      mockResourceRepo.findByTopicId.mockReturnValue([]);

      const dto = { name: "Test" };
      const result = service.createTopic(dto as any);

      expect(mockTopicRepo.create).toHaveBeenCalled();
      expect(result.name).toBe("Test");
    });

    it("throws ServiceError if topic creation fails", () => {
      mockTopicRepo.findByIdWithChildren.mockReturnValue(null);
      mockResourceRepo.findByTopicId.mockReturnValue([]);

      expect(() => service.createTopic({ name: "Test" } as any)).toThrow(ServiceError);
    });

    it("throws ServiceError if parentTopicId does not exist", () => {
      mockTopicRepo.findById.mockReturnValue(null);

      expect(() =>
        service.createTopic({ name: "Test", parentTopicId: "nonexistent" } as any),
      ).toThrow(ServiceError);
    });
  });

  describe("updateTopic", () => {
    it("throws ServiceError if topic does not exist", () => {
      mockTopicRepo.findById.mockReturnValue(null);
      expect(() => service.updateTopic("id1", {} as any)).toThrow(ServiceError);
    });

    it("throws ServiceError if update fails", () => {
      const topic = new Topic({ id: "uuid", topicKey: "k1", name: "Test", createdAt: new Date() });
      mockTopicRepo.findById.mockReturnValue(topic);
      mockTopicRepo.update.mockReturnValue(topic);
      mockTopicRepo.findByIdWithChildren.mockReturnValue(null);
      mockResourceRepo.findByTopicId.mockReturnValue([]);

      expect(() => service.updateTopic("id1", {} as any)).toThrow(ServiceError);
    });
  });

  describe("deleteTopicById", () => {
    it("throws ServiceError if topic does not exist", () => {
      mockTopicRepo.findById.mockReturnValue(null);
      expect(() => service.deleteTopicById("id1")).toThrow(ServiceError);
    });

    it("calls deleteById if topic exists", () => {
      const topic = new Topic({ id: "uuid", topicKey: "k1", name: "Test", createdAt: new Date() });
      mockTopicRepo.findById.mockReturnValue(topic);

      service.deleteTopicById("id1");

      expect(mockTopicRepo.deleteById).toHaveBeenCalledWith("id1");
    });
  });

  describe("findTreeById", () => {
    it("calls findShortestPath when startId and endId provided", async () => {
      const mockTree = { id: "root", children: [] };
      const mockPath = { shortest_path: ["a", "b", "c"] };

      mockTopicRepo.findTreeIdsById.mockReturnValue(mockTree);
      (findShortestPath as jest.Mock).mockReturnValue(mockPath);

      const result = await service.findTreeById("root", "a", "c");

      expect(findShortestPath).toHaveBeenCalledWith(mockTree, "a", "c");
      expect(result).toEqual({ topicTree: mockTree, shortest_path: ["a", "b", "c"] });
    });

    it("returns tree without path if startId/endId not provided", async () => {
      const mockTree = { id: "root", children: [] };
      mockTopicRepo.findTreeIdsById.mockReturnValue(mockTree);

      const result = await service.findTreeById("root");

      expect(result).toEqual({ topicTree: mockTree });
    });

    it("returns default empty tree if root not found", async () => {
      mockTopicRepo.findTreeIdsById.mockReturnValue(null);

      const result = await service.findTreeById("root");

      expect(result).toEqual({
        topicTree: { id: "root", children: [] },
        message: "Tree with rootId root not found",
      });
    });
  });
});
