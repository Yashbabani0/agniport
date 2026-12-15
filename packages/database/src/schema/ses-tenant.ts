import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { organization } from "./auth-schema";
import { provisioningStatusEnum } from "./enums";

export const sesTenant = pgTable(
  "ses_tenant",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),

    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organization.id, {
        onDelete: "restrict",
      }),

    // AWS resource information
    awsTenantId: text("aws_tenant_id").unique(),

    tenantName: text("tenant_name").notNull(),

    tenantArn: text("tenant_arn").unique(),

    region: text("region").notNull(),

    awsAccountId: text("aws_account_id").notNull(),

    // Internal provisioning status
    status: provisioningStatusEnum("status").default("pending").notNull(),

    // Raw AWS sending status
    sendingStatus: text("sending_status"),

    // Error recovery
    lastErrorCode: text("last_error_code"),

    lastErrorAt: timestamp("last_error_at", {
      withTimezone: true,
    }),

    // AWS timestamps
    awsCreatedAt: timestamp("aws_created_at", {
      withTimezone: true,
    }),

    lastSyncedAt: timestamp("last_synced_at", {
      withTimezone: true,
    }),

    // Application timestamps
    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },

  (table) => [
    uniqueIndex("ses_tenant_org_region_account_uidx").on(
      table.organizationId,
      table.region,
      table.awsAccountId,
    ),

    uniqueIndex("ses_tenant_name_region_account_uidx").on(
      table.tenantName,
      table.region,
      table.awsAccountId,
    ),

    // Required for the tenant configuration set's AWS location foreign key
    uniqueIndex("ses_tenant_location_uidx").on(
      table.id,
      table.region,
      table.awsAccountId,
    ),

    // Required for the composite domain foreign key
    uniqueIndex("ses_tenant_ownership_uidx").on(
      table.id,
      table.organizationId,
      table.region,
      table.awsAccountId,
    ),
  ],
);

export type SesTenantRecord = typeof sesTenant.$inferSelect;

export type NewSesTenantRecord = typeof sesTenant.$inferInsert;
