import { logger } from "../config/logger";
import { ensureConfigurationSet } from "../modules/configuration-sets/configuration-set.service";
import { sesClient } from "../providers/aws/ses/ses.client";

async function main(): Promise<void> {
  logger.info("Starting AgniPort SES infrastructure setup");

  const transactional = await ensureConfigurationSet("transactional");

  logger.info(
    {
      id: transactional.id,
      name: transactional.name,
      region: transactional.region,
      status: transactional.status,
    },
    "Transactional configuration set ready",
  );

  logger.info("AgniPort SES infrastructure setup completed");
}

try {
  await main();
} catch (error) {
  logger.error(
    {
      errorType: error instanceof Error ? error.name : "UnknownError",
    },
    "SES infrastructure setup failed",
  );

  process.exitCode = 1;
} finally {
  sesClient.destroy();
}
