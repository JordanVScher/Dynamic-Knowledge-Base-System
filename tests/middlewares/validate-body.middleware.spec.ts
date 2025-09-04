import { z } from "zod";
import { validateBody } from "../../src/middlewares/validate-body.middleware";

describe("validateBody middleware", () => {
  let mockReq: any;
  let mockRes: any;
  let mockNext: jest.Mock;

  beforeEach(() => {
    mockReq = { body: {} };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };
    mockNext = jest.fn();
  });

  it("should call next() if schema is valid", () => {
    const schema = z.object({ name: z.string() });
    mockReq.body = { name: "Test" };

    const middleware = validateBody(schema);
    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).toHaveBeenCalled();
    expect(mockRes.status).not.toHaveBeenCalled();
    expect(mockRes.json).not.toHaveBeenCalled();
  });

  it("should return 400 with Zod errors if schema is invalid", () => {
    const schema = z.object({ name: z.string() });
    mockReq.body = { name: 123 }; // invalid type

    const middleware = validateBody(schema);
    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).not.toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith(
      expect.objectContaining({
        errors: expect.arrayContaining([
          expect.objectContaining({ path: "name", code: "invalid_type" }),
        ]),
      })
    );
  });

  it("should return 400 with fallback message for non-Zod errors", () => {
    const badSchema: any = { parse: () => { throw new Error("unexpected"); } };
    const middleware = validateBody(badSchema);

    middleware(mockReq, mockRes, mockNext);

    expect(mockNext).not.toHaveBeenCalled();
    expect(mockRes.status).toHaveBeenCalledWith(400);
    expect(mockRes.json).toHaveBeenCalledWith({ message: "Invalid request body" });
  });
});
