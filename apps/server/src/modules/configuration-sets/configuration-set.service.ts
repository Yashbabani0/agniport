import {
  db,
  configurationSet,
  sesTenant,
  sesTenantConfigurationSet,
  and,
  eq,
  type ConfigurationSet,
  type SesTenantRecord,
} from "database";
import { env } from "../../config/env";
import { logger } from "../../config/logger";
import { ApiError } from "../../errors/api-error";
import {
  getConfigurationSetName,
  ensureSesConfigurationSet,
  type ConfigurationSetPurpose,
} from "../../providers/aws/ses/ses.configuration-set";
import { associateTenantResource } from "../../providers/aws/ses/ses.tenant";

const serviceLogger = logger.child({
  module: "configuration-sets",
});

function getErrorCode(error: unknown): string {
  if (error instanceof ApiError) {
    return error.code;
  }

  return "internal_server_error";
}

// Provision or synchronize a shared configuration set
export async function ensureConfigurationSet(
  purpose: ConfigurationSetPurpose,
): Promise<ConfigurationSet> {
  const name = getConfigurationSetName(purpose);

  const scope = and(
    eq(configurationSet.name, name),
    eq(configurationSet.region, env.AWS_REGION),
    eq(configurationSet.awsAccountId, env.AWS_ACCOUNT_ID),
  );

  // Reserve the database record
  await db
    .insert(configurationSet)
    .values({
      name,
      purpose,
      region: env.AWS_REGION,
      awsAccountId: env.AWS_ACCOUNT_ID,

      status: "pending",

      sendingEnabled: false,
      reputationMetricsEnabled: false,
    })
    .onConflictDoNothing({
      target: [
        configurationSet.name,
        configurationSet.region,
        configurationSet.awsAccountId,
      ],
    });

  const [record] = await db
    .select()
    .from(configurationSet)
    .where(scope)
    .limit(1);

  if (!record) {
    throw ApiError.internal();
  }

  if (record.purpose !== purpose) {
    throw ApiError.conflict("Configuration set purpose does not match.");
  }

  if (record.status === "deleting") {
    throw ApiError.conflict("Configuration set is being removed.");
  }

  try {
    const awsConfigurationSet = await ensureSesConfigurationSet(name, purpose);

    const [updated] = await db
      .update(configurationSet)
      .set({
        arn: awsConfigurationSet.arn,

        status: "active",

        sendingEnabled: awsConfigurationSet.sendingEnabled,

        reputationMetricsEnabled: awsConfigurationSet.reputationMetricsEnabled,

        dedicatedIpPool: awsConfigurationSet.dedicatedIpPool,

        lastSyncedAt: new Date(),

        lastErrorCode: null,
        lastErrorAt: null,
      })
      .where(eq(configurationSet.id, record.id))
      .returning();

    if (!updated) {
      throw ApiError.internal();
    }

    serviceLogger.info(
      {
        configurationSetId: updated.id,
        name: updated.name,
        purpose,
      },
      "Configuration set synchronized",
    );

    return updated;
  } catch (error) {
    await db
      .update(configurationSet)
      .set({
        status: "failed",
        lastErrorCode: getErrorCode(error),
        lastErrorAt: new Date(),
      })
      .where(eq(configurationSet.id, record.id));

    throw error;
  }
}

// Associate a configuration set with an SES tenant
export async function ensureTenantConfigurationSet(
  tenant: SesTenantRecord,
  purpose: ConfigurationSetPurpose,
): Promise<void> {
  if (tenant.status !== "active") {
    throw ApiError.conflict("SES tenant has not been provisioned.");
  }

  if (
    tenant.region !== env.AWS_REGION ||
    tenant.awsAccountId !== env.AWS_ACCOUNT_ID
  ) {
    throw ApiError.conflict("SES tenant belongs to a different AWS location.");
  }

  const config = await ensureConfigurationSet(purpose);

  if (!config.arn) {
    throw ApiError.internal();
  }

  if (!config.sendingEnabled) {
    throw ApiError.serviceUnavailable(
      "The requested email service is temporarily disabled.",
    );
  }

  const scope = and(
    eq(sesTenantConfigurationSet.sesTenantId, tenant.id),
    eq(sesTenantConfigurationSet.configurationSetId, config.id),
  );

  await db
    .insert(sesTenantConfigurationSet)
    .values({
      sesTenantId: tenant.id,
      configurationSetId: config.id,
      region: tenant.region,
      awsAccountId: tenant.awsAccountId,
      status: "pending",
    })
    .onConflictDoNothing({
      target: [
        sesTenantConfigurationSet.sesTenantId,
        sesTenantConfigurationSet.configurationSetId,
      ],
    });

  try {
    await associateTenantResource(tenant.tenantName, config.arn);

    await db
      .update(sesTenantConfigurationSet)
      .set({
        status: "active",
        associatedAt: new Date(),
        lastErrorCode: null,
      })
      .where(scope);

    serviceLogger.info(
      {
        sesTenantId: tenant.id,
        configurationSetId: config.id,
        purpose,
      },
      "Tenant configuration set association synchronized",
    );
  } catch (error) {
    await db
      .update(sesTenantConfigurationSet)
      .set({
        status: "failed",
        lastErrorCode: getErrorCode(error),
      })
      .where(scope);

    throw error;
  }
}

// Provision the transactional set for a stored tenant
export async function provisionTenantTransactionalConfig(
  tenantId: string,
  organizationId: string,
): Promise<void> {
  const [tenant] = await db
    .select()
    .from(sesTenant)
    .where(
      and(
        eq(sesTenant.id, tenantId),
        eq(sesTenant.organizationId, organizationId),
      ),
    )
    .limit(1);

  if (!tenant) {
    throw ApiError.notFound("SES tenant not found.");
  }

  await ensureTenantConfigurationSet(tenant, "transactional");
}
