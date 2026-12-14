import { ERROR_CODES, type ErrorCode } from "./error-codes";
import type { ApiErrorOptions, ErrorDetail } from "../types/error.types";

export class ApiError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details: ErrorDetail[] | undefined;

  constructor(options: ApiErrorOptions) {
    super(options.message, {
      cause: options.cause,
    });

    this.name = "ApiError";
    this.code = options.code;
    this.statusCode = options.statusCode;
    this.details = options.details;

    if (
      !Number.isInteger(this.statusCode) ||
      this.statusCode < 400 ||
      this.statusCode > 599
    ) {
      throw new RangeError("Invalid API error status code");
    }

    Error.captureStackTrace?.(this, ApiError);
  }

  static badRequest(
    message = "The request is invalid.",
    details?: ErrorDetail[],
  ): ApiError {
    return new ApiError({
      code: ERROR_CODES.BAD_REQUEST,
      statusCode: 400,
      message,
      ...(details ? { details } : {}),
    });
  }

  static validation(details: ErrorDetail[]): ApiError {
    return new ApiError({
      code: ERROR_CODES.VALIDATION_ERROR,
      statusCode: 400,
      message: "The request contains invalid fields.",
      details,
    });
  }

  static unauthorized(message = "Authentication is required."): ApiError {
    return new ApiError({
      code: ERROR_CODES.UNAUTHORIZED,
      statusCode: 401,
      message,
    });
  }

  static forbidden(
    message = "You do not have permission to perform this action.",
  ): ApiError {
    return new ApiError({
      code: ERROR_CODES.FORBIDDEN,
      statusCode: 403,
      message,
    });
  }

  static notFound(message = "The requested resource was not found."): ApiError {
    return new ApiError({
      code: ERROR_CODES.NOT_FOUND,
      statusCode: 404,
      message,
    });
  }

  static conflict(message = "The resource already exists."): ApiError {
    return new ApiError({
      code: ERROR_CODES.CONFLICT,
      statusCode: 409,
      message,
    });
  }

  static tooManyRequests(
    message = "Too many requests. Please try again later.",
  ): ApiError {
    return new ApiError({
      code: ERROR_CODES.RATE_LIMIT_EXCEEDED,
      statusCode: 429,
      message,
    });
  }

  static internal(cause?: unknown): ApiError {
    return new ApiError({
      code: ERROR_CODES.INTERNAL_SERVER_ERROR,
      statusCode: 500,
      message: "An unexpected error occurred.",
      cause,
    });
  }

  static serviceUnavailable(
    message = "The service is temporarily unavailable.",
  ): ApiError {
    return new ApiError({
      code: ERROR_CODES.SERVICE_UNAVAILABLE,
      statusCode: 503,
      message,
    });
  }
}
