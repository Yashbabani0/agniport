import { z } from "zod";

const dnsLabelSchema = z
  .string()
  .regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/, "Must be a valid DNS label");

const envSchema = z
  .object({
    // Server
    PORT: z.coerce.number().int().min(1).max(65535).default(3002),

    HOST: z.string().trim().min(1).default("localhost"),

    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),

    // Database
    DATABASE_URL: z
      .url()
      .refine(
        (value) => /^postgres(?:ql)?:\/\//.test(value),
        "Must be a valid PostgreSQL connection URL",
      ),

    // AWS
    AWS_REGION: z
      .string()
      .regex(/^[a-z]{2}(?:-[a-z0-9]+)+-\d+$/, "Invalid AWS region format"),

    AWS_ACCOUNT_ID: z
      .string()
      .regex(/^\d{12}$/, "AWS account ID must contain 12 digits"),

    AWS_ACCESS_KEY_ID: z.string().min(1).optional(),

    AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),

    AWS_SESSION_TOKEN: z.string().min(1).optional(),

    // Encryption
    DOMAIN_KEY_ENCRYPTION_KEY: z
      .string()
      .regex(
        /^[a-fA-F0-9]{64}$/,
        "Encryption key must be a 32-byte hexadecimal key",
      ),

    // Amazon SES
    SES_DKIM_SELECTOR: dnsLabelSchema.default("agniport"),

    SES_MAIL_FROM_PREFIX: dnsLabelSchema.default("send"),

    SES_TENANT_ENABLED: z.stringbool().default(true),

    SES_TRANSACTIONAL_CONFIGURATION_SET: z
      .string()
      .min(1)
      .max(64)
      .regex(/^[a-zA-Z0-9_-]+$/)
      .default("agniport-transactional"),

    SES_MARKETING_CONFIGURATION_SET: z
      .string()
      .min(1)
      .max(64)
      .regex(/^[a-zA-Z0-9_-]+$/)
      .default("agniport-marketing"),

    SES_REPUTATION_METRICS_ENABLED: z.stringbool().default(false),

    // CORS
    CORS_ORIGINS: z
      .string()
      .default("http://localhost:3000,http://localhost:3001")
      .transform((value) =>
        value
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean),
      )
      .pipe(
        z
          .array(
            z.url().refine((value) => {
              const url = new URL(value);

              return (
                ["http:", "https:"].includes(url.protocol) &&
                url.origin === value
              );
            }, "Must be a valid HTTP or HTTPS origin"),
          )
          .min(1),
      ),

    // Logging
    LOG_LEVEL: z
      .enum(["trace", "debug", "info", "warn", "error", "fatal", "silent"])
      .default("info"),
  })
  .superRefine((data, ctx) => {
    // AWS access key and secret must be provided together.
    if (
      Boolean(data.AWS_ACCESS_KEY_ID) !== Boolean(data.AWS_SECRET_ACCESS_KEY)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["AWS_ACCESS_KEY_ID"],
        message:
          "AWS access key ID and secret access key must be provided together",
      });
    }
  });

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:");

  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

export const env = result.data;

export type Env = z.infer<typeof envSchema>;

export const isDevelopment = env.NODE_ENV === "development";
export const isProduction = env.NODE_ENV === "production";
export const isTest = env.NODE_ENV === "test";
