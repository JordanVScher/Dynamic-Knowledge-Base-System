// src/helpers/errorHandler.ts
import type { Response } from "express";
import type { ErrorResponse } from "../responses/ErrorResponse";

export const sendError = (res: Response, error: ErrorResponse) => {
	return res.status(error.code ?? 500).json(error);
};
