import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { provisioningStatusEnum, configurationSetPurposeEnum } from "./enums";

export const configurationSet = pgTable(
  "configuration_set",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),

    name: text("name").notNull(),

    arn: text("arn").unique(),

    region: text("region").notNull(),

    awsAccountId: text("aws_account_id").notNull(),

    purpose: configurationSetPurposeEnum("purpose").notNull(),

    status: provisioningStatusEnum("status").default("pending").notNull(),

    // Provider configuration
    sendingEnabled: boolean("sending_enabled").default(true).notNull(),

    reputationMetricsEnabled: boolean("reputation_metrics_enabled")
      .default(true)
      .notNull(),

    // Optional future configuration
    dedicatedIpPool: text("dedicated_ip_pool"),

    // Synchronization
    lastSyncedAt: timestamp("last_synced_at", {
      withTimezone: true,
    }),

    lastErrorCode: text("last_error_code"),

    lastErrorAt: timestamp("last_error_at", {
      withTimezone: true,
    }),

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
    uniqueIndex("configuration_set_name_uidx").on(
      table.name,
      table.region,
      table.awsAccountId,
    ),

    uniqueIndex("configuration_set_location_uidx").on(
      table.id,
      table.region,
      table.awsAccountId,
    ),
  ],
);

export type ConfigurationSet = typeof configurationSet.$inferSelect;

export type NewConfigurationSet = typeof configurationSet.$inferInsert;
