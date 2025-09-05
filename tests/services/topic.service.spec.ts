import { TopicService } from "../../src/services/topic.service";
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

describe("TopicService.findTreeById", () => {
  let topicRepo: any;
  let resourceRepo: any;
  let service: TopicService;

  beforeEach(() => {
    topicRepo = {
      findTreeIdsById: jest.fn(),
    };
    resourceRepo = {};
    service = new TopicService(topicRepo, resourceRepo);
  });

  it("calls findShortestPath when both startId and endId provided", async () => {
    const mockTree = { id: "root", children: [] };
    const mockPath = { shortest_path: ["a", "b", "c"] };

    topicRepo.findTreeIdsById.mockReturnValue(mockTree);

    // cast the default-exported function to mocked function
    const mockedFindShortestPath = findShortestPath as jest.MockedFunction<typeof findShortestPath>;
    mockedFindShortestPath.mockReturnValue(mockPath);

    const result = await service.findTreeById("root", "a", "c");

    expect(mockedFindShortestPath).toHaveBeenCalledWith(mockTree, "a", "c");
    expect(result).toEqual({ topicTree: mockTree, shortest_path: ["a", "b", "c"] });
  });
});
});
