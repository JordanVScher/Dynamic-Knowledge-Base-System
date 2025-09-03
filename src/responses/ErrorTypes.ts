import type { ErrorResponse } from "./ErrorResponse";

export const ErrorTypes: Record<string, ErrorResponse> = {
	TOPIC_NOT_FOUND: { message: "Topic not found", code: 404 },
	INVALID_QUERY_PARAM: { message: "Invalid query parameter", code: 400 },
	INTERNAL_SERVER_ERROR: { message: "Internal server error", code: 500 },
	UNAUTHORIZED: { message: "Unauthorized", code: 401 },
	FORBIDDEN: { message: "Forbidden", code: 403 },
	FORBTOPIC_CREATE_FAILUREIDDEN: {
		message: "Failed to create topic",
		code: 500,
	},
};
