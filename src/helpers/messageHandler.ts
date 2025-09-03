import type { Response } from "express";

export const sendMessage = (
	res: Response,
	message: string,
	code: number = 200,
) => {
	return res.status(code).json({ message });
};
