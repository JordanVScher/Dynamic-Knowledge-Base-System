import type { NextFunction, Request, Response } from "express";
import type { ZodObject } from "zod";
import { ZodError } from "zod";

export const validateQuery =
	(schema: ZodObject) => (req: Request, res: Response, next: NextFunction) => {
		try {
			schema.parse(req.query);
			return next();
		} catch (err: any) {
			if (err instanceof ZodError) {
				const errors = err.issues.map((issue) => ({
					path: issue.path.join("."),
					message: issue.message,
					code: issue.code,
				}));

				return res.status(400).json({ errors });
			}

			return res.status(400).json({ errors: err.errors });
		}
	};
