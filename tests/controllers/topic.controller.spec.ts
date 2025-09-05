import { TopicController } from "../../src/controllers/topic.controller";
import { Messages } from "../../src/responses/messages";
import type { TopicResponse } from "../../src/responses/topic-response";
import type { TopicService } from "../../src/services/topic.service";

describe("TopicController", () => {
  let controller: TopicController;
  let mockService: jest.Mocked<TopicService>;
  let mockRes: any;

  const createMockTopicResponse = (): TopicResponse => ({
    id: "t1",
    topicId: "t1",
    name: "Topic 1",
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    children: [],
    resources: [],
    parent: undefined,
  });

  beforeEach(() => {
    mockService = {
      createTopic: jest.fn(),
      updateTopic: jest.fn(),
      getTopicById: jest.fn(),
      deleteTopicById: jest.fn(),
      getTopicByVersion: jest.fn(),
      findTreeById: jest.fn(),
    } as unknown as jest.Mocked<TopicService>;

    controller = new TopicController(mockService);

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
  });

  describe("createTopic", () => {
    it("should return 201 with result on success", () => {
      const mockResult = createMockTopicResponse();
      mockService.createTopic.mockReturnValue(mockResult);

      controller.createTopic({ body: {} } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });
  });

  describe("updateTopic", () => {
    it("should return result on success", () => {
      const mockResult = createMockTopicResponse();
      mockService.updateTopic.mockReturnValue(mockResult);

      controller.updateTopic({ params: { id: "t1" }, body: {} } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });
  });

  describe("getTopicById", () => {
    it("should return result on success", () => {
      const mockResult = createMockTopicResponse();
      mockService.getTopicById.mockReturnValue(mockResult);

      controller.getTopicById({ params: { id: "t1" }, query: {} } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });
  });

  describe("deleteTopicById", () => {
    it("should return success message on delete", () => {
      controller.deleteTopicById({ params: { id: "t1" } } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({ message: Messages.TOPIC_DELETED_SUCCESS });
    });
  });

  describe("getTopicByVersion", () => {
    it("should return topic on success", () => {
      const mockTopic = createMockTopicResponse();
      mockService.getTopicByVersion.mockReturnValue(mockTopic as any);

      controller.getTopicByVersion(
        { params: { topicKey: "t1", version: "1" } } as any,
        mockRes,
      );

      expect(mockRes.json).toHaveBeenCalledWith(mockTopic);
    });
  });

  describe("getTopicTree", () => {
    it("should return tree on success", async () => {
      const mockTree = { topicTree: { id: "root", children: [] } };
      mockService.findTreeById.mockResolvedValue(mockTree as any);

      await controller.getTopicTree({ params: { id: "root" }, query: {} } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockTree);
    });
  });
});
