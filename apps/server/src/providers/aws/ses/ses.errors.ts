import { SESv2ServiceException } from "@aws-sdk/client-sesv2";
import { ApiError } from "../../../errors/api-error";
import { ERROR_CODES } from "../../../errors/error-codes";
import { logger } from "../../../config/logger";

const sesLogger = logger.child({
  provider: "aws-ses",
});

export function mapSesError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof SESv2ServiceException) {
    sesLogger.error(
      {
        errorType: error.name,
        awsRequestId: error.$metadata.requestId,
        httpStatusCode: error.$metadata.httpStatusCode,
        attempts: error.$metadata.attempts,
      },
      "AWS SES operation failed",
    );

    switch (error.name) {
      case "TooManyRequestsException":
      case "ThrottlingException":
        return new ApiError({
          code: ERROR_CODES.PROVIDER_RATE_LIMIT_EXCEEDED,
          statusCode: 503,
          message:
            "The email provider is temporarily busy. Please try again later.",
          cause: error,
        });

      case "ServiceUnavailableException":
      case "InternalServiceErrorException":
        return new ApiError({
          code: ERROR_CODES.PROVIDER_UNAVAILABLE,
          statusCode: 503,
          message: "The email provider is temporarily unavailable.",
          cause: error,
        });

      default:
        return new ApiError({
          code: ERROR_CODES.PROVIDER_ERROR,
          statusCode: 502,
          message: "The email provider could not complete the operation.",
          cause: error,
        });
    }
  }

  sesLogger.error(
    {
      errorType: error instanceof Error ? error.name : "UnknownError",
    },
    "Unexpected SES client error",
  );

  return ApiError.internal(error);
}
