import { ErrorTypes } from "../responses/ErrorTypes";

export class ServiceError extends Error {
  public readonly errorType: keyof typeof ErrorTypes;

  constructor(errorType: keyof typeof ErrorTypes) {
    super(errorType);
    this.errorType = errorType;
  }
}
