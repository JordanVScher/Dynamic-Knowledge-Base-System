import { validateQuery } from "../../src/middlewares/validate-query.middleware";
import { z } from "zod";

describe("validateQuery middleware", () => {
  let mockReq: any;
  let mockRes: any;
  let mockNext: jest.Mock;

  beforeEach(() => {
    mockReq = { query: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  it("should call next() if query is valid", () => {
    const schema = z.object({
      id: z.string(),
      page: z.optional(z.string()),
    });

    mockReq.query = { id: "123", page: "1" };

    const middleware = validateQuery(schema);
    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.status).not.toHaveBeenCalled();
    expect(mockRes.json).not.toHaveBeenCalled();
  });

  it("should return 400 with errors if query is invalid", () => {
    const schema = z.object({
      id: z.string(),
      page: z.string(),
    });

    mockReq.query = { page: "1" }; // missing 'id'

    const middleware = validateQuery(schema);
    middleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({
      errors: [
     {
        path: "id",
        message: "Invalid input: expected string, received undefined",
        code: "invalid_type",
      },
      ],
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it("should handle non-Zod errors gracefully", () => {
    const schema = { parse: jest.fn(() => { throw { errors: ["Some error"] }; }) } as any;

    const middleware = validateQuery(schema);
    middleware(mockReq, mockRes, mockNext);

    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ errors: ["Some error"] });
    expect(mockNext).not.toHaveBeenCalled();
  });
});
