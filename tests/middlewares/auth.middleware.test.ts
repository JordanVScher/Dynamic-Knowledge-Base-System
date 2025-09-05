import express from "express";
import request from "supertest";
import { UserRole } from "../../src/entities/enum/user-role.enum";
import { UserRepository } from "../../src/repositories/user.repository";
import { authorize } from "../../src/middlewares/auth.middleware"

jest.mock("../../src/repositories/user.repository");

const MockUserRepo = UserRepository as jest.MockedClass<typeof UserRepository>;

describe("authorize middleware", () => {
	const app = express();
	app.get("/protected", authorize("delete"), (_req, res) => {
		res.json({ message: "Access granted" });
	});

	beforeEach(() => {
		MockUserRepo.mockClear();
	});

	it("returns 400 if no x-user-id header", async () => {
		const res = await request(app).get("/protected");
		expect(res.status).toBe(400);
		expect(res.body.message).toBe("x-user-id header required");
	});

	it("returns 403 if user role is insufficient", async () => {
		MockUserRepo.prototype.findById = jest
			.fn()
			.mockResolvedValue({ id: "1", role: UserRole.EDITOR });
		const res = await request(app).get("/protected").set("x-user-id", "1");
		expect(res.status).toBe(403);
		expect(res.body.message).toBe("Forbidden");
	});

	it("returns 200 if user has sufficient permissions", async () => {
		MockUserRepo.prototype.findById = jest
			.fn()
			.mockResolvedValue({ id: "1", role: UserRole.ADMIN });
		const res = await request(app).get("/protected").set("x-user-id", "1");
		expect(res.status).toBe(200);
		expect(res.body.message).toBe("Access granted");
	});
});
