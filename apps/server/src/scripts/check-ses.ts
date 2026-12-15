import { logger } from "../config/logger";
import { getSesAccountStatus } from "../providers/aws/ses/ses.account";
import { sesClient } from "../providers/aws/ses/ses.client";
import { ApiError } from "../errors/api-error";

async function main(): Promise<void> {
  logger.info("Checking AWS SES connectivity");

  try {
    const account = await getSesAccountStatus();

    logger.info({ account }, "AWS SES connection successful");

    if (!account.productionAccessEnabled) {
      logger.warn("AWS SES production access is not enabled");
    }

    if (!account.sendingEnabled) {
      logger.warn("AWS SES email sending is disabled");
    }
  } catch (error: unknown) {
    logger.error(
      {
        errorType: error instanceof Error ? error.name : "UnknownError",
      },
      "SES infrastructure setup failed",
    );

    // Temporary local development diagnostics
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Underlying cause:", error.cause);

      if (error.cause instanceof Error) {
        console.error("Cause message:", error.cause.message);
      }
    }

    process.exitCode = 1;
  } finally {
    sesClient.destroy();
  }
}

await main();
