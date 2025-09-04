import type { NextFunction, Request, Response } from "express";
import { SQLiteConnection } from "../config/db/SQLiteConnection";
import type { UserRole } from "../entities/enum/UserRole";
import { UserRepository } from "../repositories/User.repository";

const db = new SQLiteConnection();
const userRepo = new UserRepository(db);

/**
 * Middleware to validate user by x-user-id header and role.
 * @param allowedRoles Roles allowed to access the route
 */
export const authorize =
	(...allowedRoles: UserRole[]) =>
	async (req: Request, res: Response, next: NextFunction) => {
		const userId = req.headers["x-user-id"] as string;

		if (!userId) {
			return res.status(400).json({ message: "x-user-id header is required" });
		}

		const user = userRepo.findById(userId);
		if (!user) {
			return res.status(404).json({ message: "User not found" });
		}

		if (!allowedRoles.includes(user.role)) {
			return res.status(403).json({ message: "Insufficient permissions" });
		}

		(req as any).user = user;

		next();
	};
