import {
  CreateConfigurationSetCommand,
  GetConfigurationSetCommand,
  DeleteConfigurationSetCommand,
  PutConfigurationSetSendingOptionsCommand,
  PutConfigurationSetReputationOptionsCommand,
  AlreadyExistsException,
  NotFoundException,
  type GetConfigurationSetCommandOutput,
} from "@aws-sdk/client-sesv2";
import { sesClient } from "./ses.client";
import { mapSesError } from "./ses.errors";
import { env } from "../../../config/env";
import { logger } from "../../../config/logger";

const configurationSetLogger = logger.child({
  module: "configuration-sets",
  provider: "aws-ses",
});

export type ConfigurationSetPurpose = "transactional" | "marketing";

export interface SesConfigurationSet {
  name: string;
  arn: string;
  region: string;
  awsAccountId: string;

  sendingEnabled: boolean;
  reputationMetricsEnabled: boolean;

  dedicatedIpPool: string | null;
}

// Get the configured name based on its purpose
export function getConfigurationSetName(
  purpose: ConfigurationSetPurpose,
): string {
  switch (purpose) {
    case "transactional":
      return env.SES_TRANSACTIONAL_CONFIGURATION_SET;

    case "marketing":
      return env.SES_MARKETING_CONFIGURATION_SET;
  }
}

// Construct the AWS resource ARN
export function getConfigurationSetArn(name: string): string {
  return (
    `arn:aws:ses:${env.AWS_REGION}:` +
    `${env.AWS_ACCOUNT_ID}:configuration-set/${name}`
  );
}

// Normalize the AWS response
function normalizeConfigurationSet(
  response: GetConfigurationSetCommandOutput,
): SesConfigurationSet {
  if (!response.ConfigurationSetName) {
    throw new Error("Invalid SES configuration set response");
  }

  return {
    name: response.ConfigurationSetName,

    arn: getConfigurationSetArn(response.ConfigurationSetName),

    region: env.AWS_REGION,
    awsAccountId: env.AWS_ACCOUNT_ID,

    sendingEnabled: response.SendingOptions?.SendingEnabled ?? false,

    reputationMetricsEnabled:
      response.ReputationOptions?.ReputationMetricsEnabled ?? false,

    dedicatedIpPool: response.DeliveryOptions?.SendingPoolName ?? null,
  };
}

// Retrieve a configuration set
export async function getSesConfigurationSet(
  name: string,
): Promise<SesConfigurationSet | null> {
  try {
    const response = await sesClient.send(
      new GetConfigurationSetCommand({
        ConfigurationSetName: name,
      }),
    );

    return normalizeConfigurationSet(response);
  } catch (error) {
    if (error instanceof NotFoundException) {
      return null;
    }

    throw mapSesError(error);
  }
}

// Create a new configuration set
export async function createSesConfigurationSet(
  name: string,
  purpose: ConfigurationSetPurpose,
): Promise<void> {
  configurationSetLogger.info(
    { name, purpose },
    "Creating SES configuration set",
  );

  try {
    await sesClient.send(
      new CreateConfigurationSetCommand({
        ConfigurationSetName: name,

        SendingOptions: {
          SendingEnabled: true,
        },

        ReputationOptions: {
          ReputationMetricsEnabled: env.SES_REPUTATION_METRICS_ENABLED,
        },

        Tags: [
          {
            Key: "Application",
            Value: "AgniPort",
          },
          {
            Key: "Environment",
            Value: env.NODE_ENV,
          },
          {
            Key: "Purpose",
            Value: purpose,
          },
          {
            Key: "ManagedBy",
            Value: "AgniPort",
          },
        ],
      }),
    );

    configurationSetLogger.info(
      { name, purpose },
      "SES configuration set created successfully",
    );
  } catch (error) {
    if (error instanceof AlreadyExistsException) {
      return;
    }

    throw mapSesError(error);
  }
}

// Retrieve an existing set or create it
export async function ensureSesConfigurationSet(
  name: string,
  purpose: ConfigurationSetPurpose,
): Promise<SesConfigurationSet> {
  const existing = await getSesConfigurationSet(name);

  if (existing) {
    configurationSetLogger.debug(
      { name },
      "Reusing existing SES configuration set",
    );

    return existing;
  }

  await createSesConfigurationSet(name, purpose);

  const created = await getSesConfigurationSet(name);

  if (!created) {
    throw new Error("Unable to retrieve created SES configuration set");
  }

  return created;
}

// Enable or disable sending
export async function updateConfigurationSetSending(
  name: string,
  enabled: boolean,
): Promise<void> {
  try {
    await sesClient.send(
      new PutConfigurationSetSendingOptionsCommand({
        ConfigurationSetName: name,
        SendingEnabled: enabled,
      }),
    );

    configurationSetLogger.info(
      { name, enabled },
      "Configuration set sending status updated",
    );
  } catch (error) {
    throw mapSesError(error);
  }
}

// Enable or disable reputation metrics
export async function updateConfigurationSetReputation(
  name: string,
  enabled: boolean,
): Promise<void> {
  try {
    await sesClient.send(
      new PutConfigurationSetReputationOptionsCommand({
        ConfigurationSetName: name,
        ReputationMetricsEnabled: enabled,
      }),
    );

    configurationSetLogger.info(
      { name, enabled },
      "Configuration set reputation metrics updated",
    );
  } catch (error) {
    throw mapSesError(error);
  }
}

// Delete a configuration set
export async function deleteSesConfigurationSet(name: string): Promise<void> {
  try {
    await sesClient.send(
      new DeleteConfigurationSetCommand({
        ConfigurationSetName: name,
      }),
    );

    configurationSetLogger.info(
      { name },
      "SES configuration set deleted successfully",
    );
  } catch (error) {
    if (error instanceof NotFoundException) {
      return;
    }

    throw mapSesError(error);
  }
}
