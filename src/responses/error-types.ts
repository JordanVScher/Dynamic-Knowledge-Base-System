import type { ErrorResponse } from "./error-response";

export const ErrorTypes: Record<string, ErrorResponse> = {
	TOPIC_NOT_FOUND: { message: "Topic not found", code: 404 },
	INVALID_QUERY_PARAM: { message: "Invalid query parameter", code: 400 },
	INTERNAL_SERVER_ERROR: { message: "Internal server error", code: 500 },
	UNAUTHORIZED: { message: "Unauthorized", code: 401 },
	FORBIDDEN: { message: "Forbidden", code: 403 },
	TOPIC_CREATE_FAILURE: {
		message: "Failed to create topic",
		code: 500,
	},
	TOPIC_UPDATE_FAILURE: {
		message: "Failed to update topic",
		code: 500,
	},
	RESOURCE_NOT_FOUND_ON_TOPIC: {
		message: "Desired resource not found on requested topic",
		code: 404,
	},
};
