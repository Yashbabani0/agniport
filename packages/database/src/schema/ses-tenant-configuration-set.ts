import {
  pgTable,
  uuid,
  text,
  timestamp,
  primaryKey,
  index,
  foreignKey,
} from "drizzle-orm/pg-core";
import { sesTenant } from "./ses-tenant";
import { configurationSet } from "./configuration-set";
import { provisioningStatusEnum } from "./enums";

export const sesTenantConfigurationSet = pgTable(
  "ses_tenant_configuration_set",
  {
    sesTenantId: uuid("ses_tenant_id")
      .notNull()
      .references(() => sesTenant.id, {
        onDelete: "restrict",
      }),

    configurationSetId: uuid("configuration_set_id").notNull(),

    region: text("region").notNull(),

    awsAccountId: text("aws_account_id").notNull(),

    status: provisioningStatusEnum("status").default("pending").notNull(),

    associatedAt: timestamp("associated_at", {
      withTimezone: true,
    }),

    lastErrorCode: text("last_error_code"),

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
    primaryKey({
      columns: [table.sesTenantId, table.configurationSetId],
    }),

    index("tenant_config_set_configuration_idx").on(table.configurationSetId),

    foreignKey({
      name: "tenant_config_set_location_fk",

      columns: [table.configurationSetId, table.region, table.awsAccountId],

      foreignColumns: [
        configurationSet.id,
        configurationSet.region,
        configurationSet.awsAccountId,
      ],
    }).onDelete("restrict"),

    foreignKey({
      name: "tenant_config_set_tenant_location_fk",

      columns: [table.sesTenantId, table.region, table.awsAccountId],

      foreignColumns: [sesTenant.id, sesTenant.region, sesTenant.awsAccountId],
    }).onDelete("restrict"),
  ],
);

export type SesTenantConfigurationSet =
  typeof sesTenantConfigurationSet.$inferSelect;

export type NewSesTenantConfigurationSet =
  typeof sesTenantConfigurationSet.$inferInsert;
