import type {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler,
} from "express";
import { ZodError } from "zod";
import { logger } from "../config/logger";
import { ApiError } from "../errors/api-error";
import { ERROR_CODES } from "../errors/error-codes";
import type { ApiErrorResponse, ErrorDetail } from "../types/error.types";

function normalizeError(error: unknown): ApiError {
  // Known AgniPort errors
  if (error instanceof ApiError) {
    return error;
  }

  // Zod validation errors
  if (error instanceof ZodError) {
    const details: ErrorDetail[] = error.issues.map((issue) => ({
      field: issue.path.map(String).join(".") || "request",
      message: issue.message,
    }));

    return ApiError.validation(details);
  }

  // Express body parser errors
  if (error instanceof Error && "type" in error) {
    switch (error.type) {
      case "entity.parse.failed":
        return new ApiError({
          code: ERROR_CODES.INVALID_JSON,
          statusCode: 400,
          message: "The request body contains invalid JSON.",
        });

      case "entity.too.large":
        return new ApiError({
          code: ERROR_CODES.PAYLOAD_TOO_LARGE,
          statusCode: 413,
          message: "The request body exceeds the allowed size.",
        });

      case "encoding.unsupported":
      case "charset.unsupported":
        return new ApiError({
          code: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
          statusCode: 415,
          message: "The request uses an unsupported encoding.",
        });

      case "request.aborted":
      case "request.size.invalid":
        return ApiError.badRequest(
          "The request body is incomplete or invalid.",
        );
    }
  }

  // Unexpected errors
  return ApiError.internal(error);
}

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  req: Request,
  res: Response<ApiErrorResponse>,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const apiError = normalizeError(error);

  const requestId = String(req.id ?? "unknown");

  const requestLogger = req.log ?? logger;

  const logData = {
    requestId,
    code: apiError.code,
    statusCode: apiError.statusCode,
    errorType: error instanceof Error ? error.name : "UnknownError",
  };

  if (apiError.statusCode >= 500) {
    requestLogger.error(logData, "Request processing failed");
  } else {
    requestLogger.warn(logData, "Request rejected");
  }

  const response: ApiErrorResponse = {
    error: {
      code: apiError.code,
      message: apiError.message,
      statusCode: apiError.statusCode,
      requestId,

      ...(apiError.details ? { details: apiError.details } : {}),
    },
  };

  res.status(apiError.statusCode).json(response);
};
