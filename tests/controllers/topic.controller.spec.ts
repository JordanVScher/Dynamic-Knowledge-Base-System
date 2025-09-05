import { TopicController } from "../../src/controllers/topic.controller";
import { ErrorTypes } from "../../src/responses/ErrorTypes";
import { Messages } from "../../src/responses/Messages";
import { TopicResponse } from "../../src/responses/TopicResponse";
import type { TopicService } from "../../src/services/topic.service";

describe("TopicController", () => {
  let controller: TopicController;
  let mockService: jest.Mocked<TopicService>;
  let mockRes: any;
  let mockReq: any;

  jest.spyOn(console, "error").mockImplementation(() => {});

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
      getTopicTreeById: jest.fn(),
    } as unknown as jest.Mocked<TopicService>;

    controller = new TopicController(mockService);

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    mockReq = {
      params: { id: "t1", topicId: "t1", version: "1" },
      body: {},
      query: {},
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

    it("should return 400 if TOPIC_CREATE_FAILURE", () => {
      mockService.createTopic.mockImplementation(() => {
        throw new Error("TOPIC_CREATE_FAILURE");
      });

      controller.createTopic({ body: {} } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ErrorTypes.TOPIC_CREATE_FAILURE });
    });

    it("should return 500 on unknown error", () => {
      mockService.createTopic.mockImplementation(() => {
        throw new Error("SOME_OTHER_ERROR");
      });

      controller.createTopic({ body: {} } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ErrorTypes.INTERNAL_SERVER_ERROR });
    });
  });

  describe("updateTopic", () => {
    it("should return result on success", () => {
      const mockResult = createMockTopicResponse();
      mockService.updateTopic.mockReturnValue(mockResult);

      controller.updateTopic({ params: { id: "t1" }, body: {} } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    it("should return 404 if TOPIC_NOT_FOUND", () => {
      mockService.updateTopic.mockImplementation(() => {
        throw new Error("TOPIC_NOT_FOUND");
      });

      controller.updateTopic({ params: { id: "t1" }, body: {} } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ErrorTypes.TOPIC_NOT_FOUND });
    });
  });

  describe("getTopicById", () => {
    it("should return result on success", () => {
      const mockResult = createMockTopicResponse();
      mockService.getTopicById.mockReturnValue(mockResult);

      controller.getTopicById({ params: { id: "t1" }, query: {} } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith(mockResult);
    });

    it("should return 404 if TOPIC_NOT_FOUND", () => {
      mockService.getTopicById.mockImplementation(() => {
        throw new Error("TOPIC_NOT_FOUND");
      });

      controller.getTopicById({ params: { id: "t1" }, query: {} } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ErrorTypes.TOPIC_NOT_FOUND });
    });
  });

  describe("deleteTopicById", () => {
    it("should return success message on delete", () => {
      controller.deleteTopicById({ params: { id: "t1" } } as any, mockRes);

      expect(mockRes.json).toHaveBeenCalledWith({ message: Messages.TOPIC_DELETED_SUCCESS });
    });

    it("should return 404 if TOPIC_NOT_FOUND", () => {
      mockService.deleteTopicById.mockImplementation(() => {
        throw new Error("TOPIC_NOT_FOUND");
      });

      controller.deleteTopicById({ params: { id: "t1" } } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: ErrorTypes.TOPIC_NOT_FOUND });
    });
  });

  describe("getTopicByVersion", () => {
    it("should return topic on success", () => {
      const mockTopic = createMockTopicResponse();
      mockService.getTopicByVersion.mockReturnValue(mockTopic as any);

      controller.getTopicByVersion(
        { params: { topicId: "t1", version: "1" } } as any,
        mockRes,
      );

      expect(mockRes.json).toHaveBeenCalledWith(mockTopic);
    });

    it("should return 404 if TOPIC_VERSION_NOT_FOUND", () => {
      mockService.getTopicByVersion.mockImplementation(() => {
        throw new Error("TOPIC_VERSION_NOT_FOUND");
      });

      controller.getTopicByVersion(
        { params: { topicId: "t1", version: "2" } } as any,
        mockRes,
      );

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "TOPIC_VERSION_NOT_FOUND" });
    });

    it("should return 500 on unknown error", () => {
      mockService.getTopicByVersion.mockImplementation(() => {
        throw new Error("SOME_OTHER_ERROR");
      });

      controller.getTopicByVersion(
        { params: { topicId: "t1", version: "3" } } as any,
        mockRes,
      );

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "INTERNAL_SERVER_ERROR" });
    });
  });

  describe("getTopicTree", () => {
    it("should return topic tree successfully", () => {
      const topicTree: TopicResponse = {
        id: "t1",
        topicId: "t1",
        name: "Topic 1",
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        children: [],
        resources: [],
        parent: undefined,
      };
      mockService.getTopicTreeById.mockReturnValue(topicTree);

      controller.getTopicTree({ params: { id: "t1" } } as any, mockRes);

      expect(mockService.getTopicTreeById).toHaveBeenCalledWith("t1");
      expect(mockRes.json).toHaveBeenCalledWith(topicTree);
    });

    it("should return 404 if topic not found", () => {
      mockService.getTopicTreeById.mockImplementation(() => {
        throw new Error("TOPIC_NOT_FOUND");
      });

      controller.getTopicTree({ params: { id: "t1" } } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "TOPIC_NOT_FOUND" });
    });

    it("should return 500 for other errors", () => {
      mockService.getTopicTreeById.mockImplementation(() => {
        throw new Error("Some other error");
      });

      controller.getTopicTree({ params: { id: "t1" } } as any, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({ error: "INTERNAL_SERVER_ERROR" });
    });
  });
});
