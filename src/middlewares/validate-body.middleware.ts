import type { NextFunction, Request, Response } from "express";
import type { ZodObject } from "zod";
import { ZodError } from "zod";

export const validateBody = (schema: ZodObject) => {
	return (req: Request, res: Response, next: NextFunction) => {
		try {
			console.log("schema", schema);

			schema.parse(req.body);
			next();
		} catch (err: unknown) {
			console.log("err", err);

			if (err instanceof ZodError) {
				const errors = err.issues.map((issue) => ({
					path: issue.path.join("."),
					message: issue.message,
					code: issue.code,
				}));

				return res.status(400).json({ errors });
			}
			// fallback for unexpected errors
			return res.status(400).json({ message: "Invalid request body" });
		}
	};
};
