import type { ErrorTypes } from "../responses/error-types";

export class ServiceError extends Error {
	public readonly errorType: keyof typeof ErrorTypes;

	constructor(errorType: keyof typeof ErrorTypes) {
		super(errorType);
		this.errorType = errorType;
	}
}
