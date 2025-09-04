import type { NextFunction, Request, Response } from "express";
import { db } from "../config/db/connection";
import { UserRepository } from "../repositories/User.repository";
import { PermissionContext } from "../strategies/permission-context";

export const authorize =
	(action: "view" | "create" | "edit" | "delete") =>
	async (req: Request, res: Response, next: NextFunction) => {
		try {
			const userId = req.header("x-user-id");
			if (!userId)
				return res.status(400).json({ message: "x-user-id header required" });

			const user = await new UserRepository(db).findById(userId);
			if (!user) return res.status(404).json({ message: "User not found" });

			const permission = new PermissionContext(user);

			switch (action) {
				case "view":
					if (!permission.canView())
						return res.status(403).json({ message: "Forbidden" });
					break;
				case "create":
					if (!permission.canCreate())
						return res.status(403).json({ message: "Forbidden" });
					break;
				case "edit":
					if (!permission.canEdit())
						return res.status(403).json({ message: "Forbidden" });
					break;
				case "delete":
					if (!permission.canDelete())
						return res.status(403).json({ message: "Forbidden" });
					break;
			}

			return next();
		} catch (err) {
			console.error(err);
			return res.status(500).json({ message: "Internal server error" });
		}
	};
