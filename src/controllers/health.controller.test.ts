import type { Request, Response } from "express";
import { getHealth } from "./health.controller";

describe("Health Controller", () => {
	it("should return status 200 and {status: 'ok'}", () => {
		// Mock Express req/res objects
		const req = {} as Request;
		const res = {
			status: jest.fn().mockReturnThis(),
			json: jest.fn(),
		} as unknown as Response;

		getHealth(req, res);

		expect(res.status).toHaveBeenCalledWith(200);
		expect(res.json).toHaveBeenCalledWith({ status: "ok" });
	});
});
