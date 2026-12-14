import express, { type Express, type Request, type Response } from "express";
import type { Server } from "node:http";
import helmet from "helmet";
import cors, { type CorsOptions } from "cors";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { httpLogger } from "./middlewares/logger.middleware";
import { errorHandler } from "./middlewares/error.middleware";
import { notFoundHandler } from "./middlewares/not-found.middleware";

const app: Express = express();

// HTTP request logging
app.use(httpLogger);

// Security
app.disable("x-powered-by");
app.use(helmet());

// CORS
const corsOptions: CorsOptions = {
  origin: env.CORS_ORIGINS,

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  exposedHeaders: ["X-Request-ID"],
};

app.use(cors(corsOptions));

// Body parser
app.use(express.json({ limit: "1mb" }));

// Root route
app.get("/", (_req: Request, res: Response): void => {
  res.status(200).json({
    name: "AgniPort API",
    version: "v1",
    status: "operational",
    documentation: "https://docs.agniport.com",
  });
});

// Health check
app.get("/health", (_req: Request, res: Response): void => {
  res.status(200).json({
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Register API routes here

// Not found middleware
app.use(notFoundHandler);

// Global error middleware
app.use(errorHandler);

// Start server
const server: Server = app.listen(env.PORT, env.HOST, (): void => {
  logger.info(
    {
      host: env.HOST,
      port: env.PORT,
      environment: env.NODE_ENV,
    },
    "AgniPort API started successfully",
  );

  logger.info(`Listening at http://${env.HOST}:${env.PORT}`);
});

// Server errors
server.on("error", (error: Error): void => {
  logger.fatal(
    {
      errorType: error.name,
      code: (error as NodeJS.ErrnoException).code,
    },
    "AgniPort API server error",
  );

  process.exit(1);
});

// Graceful shutdown
let isShuttingDown: boolean = false;

function shutdown(signal: NodeJS.Signals): void {
  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info({ signal }, "Shutting down AgniPort API");

  const timeout = setTimeout(() => {
    logger.fatal("Graceful shutdown timed out");

    process.exit(1);
  }, 10_000);

  timeout.unref();

  server.close((error?: Error): void => {
    clearTimeout(timeout);

    if (error) {
      logger.error({ errorType: error.name }, "Server shutdown failed");

      process.exit(1);
    }

    logger.info("AgniPort API stopped successfully");

    process.exitCode = 0;
  });
}

process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
