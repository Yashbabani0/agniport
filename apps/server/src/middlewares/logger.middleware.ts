import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";
import { logger } from "../config/logger";

export const httpLogger = pinoHttp({
  logger,

  // Generate a unique request ID
  genReqId: (_req, res) => {
    const requestId = randomUUID();

    res.setHeader("X-Request-ID", requestId);

    return requestId;
  },

  // Automatically log HTTP requests
  autoLogging: {
    ignore: (req) => req.url === "/health",
  },

  // Determine log level from HTTP status
  customLogLevel: (_req, res, error) => {
    if (error || res.statusCode >= 500) {
      return "error";
    }

    if (res.statusCode >= 400) {
      return "warn";
    }

    return "info";
  },

  customSuccessMessage: () => {
    return "Request completed";
  },

  customErrorMessage: () => {
    return "Request failed";
  },

  // Use shorter request-specific child loggers
  quietReqLogger: true,

  // Control what gets recorded
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      url: req.url?.split("?")[0],
    }),

    res: (res) => ({
      statusCode: res.statusCode,
    }),

    err: (error) => ({
      type: error.type,
    }),
  },
});
