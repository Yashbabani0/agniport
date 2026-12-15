import { createHash } from "node:crypto";
import {
  CreateTenantCommand,
  GetTenantCommand,
  DeleteTenantCommand,
  CreateTenantResourceAssociationCommand,
  DeleteTenantResourceAssociationCommand,
  AlreadyExistsException,
  NotFoundException,
  type Tenant,
} from "@aws-sdk/client-sesv2";
import { sesClient } from "./ses.client";
import { mapSesError } from "./ses.errors";
import { env } from "../../../config/env";
import { logger } from "../../../config/logger";

const tenantLogger = logger.child({
  module: "tenants",
  provider: "aws-ses",
});

export interface SesTenant {
  id: string;
  name: string;
  arn: string;
  region: string;
  sendingStatus: string | null;
  createdAt: Date | null;
}

// Generate a deterministic tenant name
export function generateTenantName(organizationId: string): string {
  if (!organizationId.trim()) {
    throw new Error("Organization ID is required");
  }

  const hash = createHash("sha256")
    .update(organizationId)
    .digest("hex")
    .slice(0, 32);

  return `agniport-${hash}`;
}

// Convert AWS tenant information into AgniPort's format
function normalizeTenant(tenant: Tenant): SesTenant {
  if (!tenant.TenantId || !tenant.TenantName || !tenant.TenantArn) {
    throw new Error("Incomplete SES tenant response");
  }

  return {
    id: tenant.TenantId,
    name: tenant.TenantName,
    arn: tenant.TenantArn,
    region: env.AWS_REGION,
    sendingStatus: tenant.SendingStatus ?? null,
    createdAt: tenant.CreatedTimestamp ?? null,
  };
}

// Retrieve an existing tenant
export async function getSesTenant(
  tenantName: string,
): Promise<SesTenant | null> {
  try {
    const response = await sesClient.send(
      new GetTenantCommand({
        TenantName: tenantName,
      }),
    );

    if (!response.Tenant) {
      throw new Error("SES returned an empty tenant response");
    }

    return normalizeTenant(response.Tenant);
  } catch (error) {
    if (error instanceof NotFoundException) {
      return null;
    }

    throw mapSesError(error);
  }
}

// Create a new tenant
export async function createSesTenant(
  organizationId: string,
): Promise<SesTenant> {
  const tenantName = generateTenantName(organizationId);

  tenantLogger.info({ tenantName }, "Creating SES tenant");

  try {
    const response = await sesClient.send(
      new CreateTenantCommand({
        TenantName: tenantName,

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
            Key: "OrganizationId",
            Value: organizationId,
          },
          {
            Key: "ManagedBy",
            Value: "AgniPort",
          },
        ],
      }),
    );

    const tenant = normalizeTenant(response);

    tenantLogger.info(
      {
        tenantId: tenant.id,
        tenantName: tenant.name,
      },
      "SES tenant created successfully",
    );

    return tenant;
  } catch (error) {
    // Handle retries and concurrent creation requests
    if (error instanceof AlreadyExistsException) {
      const existing = await getSesTenant(tenantName);

      if (existing) {
        return existing;
      }
    }

    throw mapSesError(error);
  }
}

// Return an existing tenant or create one
export async function ensureSesTenant(
  organizationId: string,
): Promise<SesTenant> {
  const tenantName = generateTenantName(organizationId);

  const existingTenant = await getSesTenant(tenantName);

  if (existingTenant) {
    tenantLogger.debug({ tenantName }, "Reusing existing SES tenant");

    return existingTenant;
  }

  return createSesTenant(organizationId);
}

// Associate a resource with a tenant
export async function associateTenantResource(
  tenantName: string,
  resourceArn: string,
): Promise<void> {
  try {
    await sesClient.send(
      new CreateTenantResourceAssociationCommand({
        TenantName: tenantName,
        ResourceArn: resourceArn,
      }),
    );

    tenantLogger.info(
      {
        tenantName,
        resourceArn,
      },
      "SES tenant resource associated",
    );
  } catch (error) {
    if (error instanceof AlreadyExistsException) {
      return;
    }

    throw mapSesError(error);
  }
}

// Remove a resource association
export async function disassociateTenantResource(
  tenantName: string,
  resourceArn: string,
): Promise<void> {
  try {
    await sesClient.send(
      new DeleteTenantResourceAssociationCommand({
        TenantName: tenantName,
        ResourceArn: resourceArn,
      }),
    );

    tenantLogger.info(
      {
        tenantName,
        resourceArn,
      },
      "SES tenant resource disassociated",
    );
  } catch (error) {
    if (error instanceof NotFoundException) {
      return;
    }

    throw mapSesError(error);
  }
}

// Delete a tenant
export async function deleteSesTenant(tenantName: string): Promise<void> {
  try {
    await sesClient.send(
      new DeleteTenantCommand({
        TenantName: tenantName,
      }),
    );

    tenantLogger.info({ tenantName }, "SES tenant deleted successfully");
  } catch (error) {
    if (error instanceof NotFoundException) {
      return;
    }

    throw mapSesError(error);
  }
}
