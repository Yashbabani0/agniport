import { randomUUID } from "node:crypto";
import { ListTenantResourcesCommand } from "@aws-sdk/client-sesv2";
import { env } from "../config/env";
import { logger } from "../config/logger";
import { sesClient } from "../providers/aws/ses/ses.client";
import {
  ensureSesConfigurationSet,
  getSesConfigurationSet,
  updateConfigurationSetSending,
  deleteSesConfigurationSet,
} from "../providers/aws/ses/ses.configuration-set";
import {
  generateTenantName,
  ensureSesTenant,
  associateTenantResource,
  disassociateTenantResource,
  deleteSesTenant,
} from "../providers/aws/ses/ses.tenant";

async function main(): Promise<void> {
  if (env.NODE_ENV !== "development") {
    throw new Error("Configuration set testing is only allowed in development");
  }

  const testId = randomUUID();

  const organizationId = `test-${testId}`;

  const tenantName = generateTenantName(organizationId);

  const configurationSetName = `agniport-test-${testId}`;

  let resourceArn: string | undefined;

  logger.info(
    {
      configurationSetName,
      tenantName,
    },
    "Starting SES configuration set integration test",
  );

  try {
    // 1. Create configuration set
    const configuration = await ensureSesConfigurationSet(
      configurationSetName,
      "transactional",
    );

    resourceArn = configuration.arn;

    logger.info({ configuration }, "Configuration set creation passed");

    // 2. Retrieve configuration set
    const retrieved = await getSesConfigurationSet(configurationSetName);

    if (!retrieved) {
      throw new Error("Configuration set retrieval failed");
    }

    logger.info("Configuration set retrieval passed");

    // 3. Confirm reuse
    const existing = await ensureSesConfigurationSet(
      configurationSetName,
      "transactional",
    );

    if (existing.arn !== configuration.arn) {
      throw new Error("Configuration set reuse failed");
    }

    logger.info("Configuration set reuse passed");

    // 4. Create temporary tenant
    const tenant = await ensureSesTenant(organizationId);

    logger.info({ tenantName: tenant.name }, "Temporary tenant created");

    // 5. Associate configuration set
    await associateTenantResource(tenant.name, configuration.arn);

    // Verify the association in AWS.
    // The temporary tenant has only one resource.
    const resources = await sesClient.send(
      new ListTenantResourcesCommand({
        TenantName: tenant.name,
      }),
    );

    const associated = resources.TenantResources?.some(
      (resource) => resource.ResourceArn === configuration.arn,
    );

    if (!associated) {
      throw new Error("Configuration set association verification failed");
    }

    logger.info("Tenant configuration set association passed");

    // 6. Disable sending
    await updateConfigurationSetSending(configurationSetName, false);

    const disabled = await getSesConfigurationSet(configurationSetName);

    if (!disabled || disabled.sendingEnabled) {
      throw new Error("Configuration set disabling failed");
    }

    logger.info("Sending disable test passed");

    // 7. Enable sending
    await updateConfigurationSetSending(configurationSetName, true);

    const enabled = await getSesConfigurationSet(configurationSetName);

    if (!enabled?.sendingEnabled) {
      throw new Error("Configuration set enabling failed");
    }

    logger.info("Sending enable test passed");

    logger.info("All SES configuration set checks passed");
  } finally {
    // Attempt every cleanup operation independently.
    if (resourceArn) {
      try {
        await disassociateTenantResource(tenantName, resourceArn);
      } catch {
        logger.error(
          { tenantName, resourceArn },
          "Resource disassociation failed",
        );

        process.exitCode = 1;
      }
    }

    try {
      await deleteSesTenant(tenantName);
    } catch {
      logger.error({ tenantName }, "Temporary tenant cleanup failed");

      process.exitCode = 1;
    }

    try {
      await deleteSesConfigurationSet(configurationSetName);

      const remaining = await getSesConfigurationSet(configurationSetName);

      if (remaining) {
        throw new Error("Configuration set still exists");
      }

      logger.info("Configuration set cleanup verified");
    } catch {
      logger.error(
        { configurationSetName },
        "Configuration set cleanup failed",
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
    "SES configuration set integration test failed",
  );

  process.exitCode = 1;
} finally {
  sesClient.destroy();
}
