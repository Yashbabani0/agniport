import pino, { type LoggerOptions } from "pino";
import { env } from "./env";

const loggerOptions: LoggerOptions = {
  name: "agniport-api",
  level: env.LOG_LEVEL,
  base: {
    service: "agniport-api",
    environment: env.NODE_ENV,
    pid: process.pid,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      'req.headers["x-api-key"]',
      'res.headers["set-cookie"]',
      "password",
      "apiKey",
      "privateKey",
      "secret",
      "accessToken",
      "refreshToken",
      "awsSecretAccessKey",
    ],
    censor: "[REDACTED]",
  },

  ...(env.NODE_ENV === "development"
    ? {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
            ignore: "pid,hostname,service,environment,name",
            singleLine: true,
          },
        },
      }
    : {}),
};

export const logger = pino(loggerOptions);
export type Logger = typeof logger;
