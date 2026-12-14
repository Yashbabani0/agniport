import type { ErrorCode } from "../errors/error-codes";

export interface ErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    statusCode: number;
    requestId: string;
    details?: ErrorDetail[];
  };
}

export interface ApiErrorOptions {
  code: ErrorCode;
  statusCode: number;
  message: string;
  details?: ErrorDetail[];
  cause?: unknown;
}
