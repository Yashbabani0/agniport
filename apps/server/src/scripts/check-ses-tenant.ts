import { randomUUID } from "node:crypto";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { sesClient } from "../providers/aws/ses/ses.client";
import {
  generateTenantName,
  ensureSesTenant,
  getSesTenant,
  deleteSesTenant,
} from "../providers/aws/ses/ses.tenant";

async function main(): Promise<void> {
  if (env.NODE_ENV !== "development") {
    throw new Error("Tenant testing is only allowed in development");
  }

  const organizationId = `test-${randomUUID()}`;

  const tenantName = generateTenantName(organizationId);

  logger.info(
    {
      organizationId,
      tenantName,
    },
    "Starting SES tenant integration test",
  );

  try {
    // Step 1: Create tenant
    const created = await ensureSesTenant(organizationId);

    logger.info({ tenant: created }, "Tenant creation passed");

    // Step 2: Retrieve tenant
    const retrieved = await getSesTenant(tenantName);

    if (!retrieved || retrieved.id !== created.id) {
      throw new Error("Tenant retrieval failed");
    }

    logger.info("Tenant retrieval passed");

    // Step 3: Ensure duplicate requests reuse tenant
    const existing = await ensureSesTenant(organizationId);

    if (existing.id !== created.id) {
      throw new Error("Tenant reuse failed");
    }

    logger.info("Tenant reuse passed");

    logger.info("All SES tenant provisioning checks passed");
  } finally {
    // Always attempt to clean up the test tenant
    try {
      await deleteSesTenant(tenantName);

      logger.info("Tenant deletion passed");

      const remaining = await getSesTenant(tenantName);

      if (remaining) {
        throw new Error("Test tenant still exists after deletion");
      }

      logger.info("Tenant cleanup verified");
    } catch (error) {
      logger.error(
        {
          tenantName,
          errorType: error instanceof Error ? error.name : "UnknownError",
        },
        "Tenant cleanup failed. Check the AWS console.",
      );

      process.exitCode = 1;
    }
  }
}

try {
  await main();
} catch (error) {
  logger.error(
    {
      errorType: error instanceof Error ? error.name : "UnknownError",
    },
    "SES tenant integration test failed",
  );

  process.exitCode = 1;
} finally {
  sesClient.destroy();
}
