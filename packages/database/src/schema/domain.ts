import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  index,
  foreignKey,
  check,
} from "drizzle-orm/pg-core";
import { organization } from "./auth-schema";
import { sesTenant } from "./ses-tenant";
import {
  domainStatusEnum,
  provisioningStatusEnum,
  dnsVerificationStatusEnum,
  mailFromBehaviorEnum,
} from "./enums";

export const domain = pgTable(
  "domain",
  {
    id: uuid("id")
      .default(sql`pg_catalog.gen_random_uuid()`)
      .primaryKey(),

    // Ownership
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organization.id, {
        onDelete: "restrict",
      }),

    sesTenantId: uuid("ses_tenant_id"),

    // Domain information
    domain: text("domain").notNull().unique(),

    region: text("region").notNull(),

    awsAccountId: text("aws_account_id").notNull(),

    sesIdentityArn: text("ses_identity_arn").unique(),

    status: domainStatusEnum("status").default("pending").notNull(),

    provisioningStatus: provisioningStatusEnum("provisioning_status")
      .default("pending")
      .notNull(),

    // DKIM configuration
    dkimSelector: text("dkim_selector").default("agniport").notNull(),

    dkimPublicKey: text("dkim_public_key").notNull(),

    dkimEncryptedPrivateKey: text("dkim_encrypted_private_key"),

    dkimSigningEnabled: boolean("dkim_signing_enabled")
      .default(false)
      .notNull(),

    dkimStatus: dnsVerificationStatusEnum("dkim_status")
      .default("not_started")
      .notNull(),

    dkimVerifiedAt: timestamp("dkim_verified_at", {
      withTimezone: true,
    }),

    // Custom MAIL FROM configuration
    mailFromDomain: text("mail_from_domain").notNull(),

    mailFromBehavior: mailFromBehaviorEnum("mail_from_behavior")
      .default("reject_message")
      .notNull(),

    mailFromStatus: dnsVerificationStatusEnum("mail_from_status")
      .default("not_started")
      .notNull(),

    mailFromVerifiedAt: timestamp("mail_from_verified_at", {
      withTimezone: true,
    }),

    // Optional DNS diagnostics
    spfStatus: dnsVerificationStatusEnum("spf_status")
      .default("not_started")
      .notNull(),

    dmarcStatus: dnsVerificationStatusEnum("dmarc_status")
      .default("not_started")
      .notNull(),

    // AWS verification information
    sesVerificationStatus: text("ses_verification_status"),

    sesVerifiedForSending: boolean("ses_verified_for_sending")
      .default(false)
      .notNull(),

    // AgniPort sending policy
    verifiedForSending: boolean("verified_for_sending")
      .default(false)
      .notNull(),

    sendingEnabled: boolean("sending_enabled").default(true).notNull(),

    // Verification timestamps
    verifiedAt: timestamp("verified_at", {
      withTimezone: true,
    }),

    lastCheckedAt: timestamp("last_checked_at", {
      withTimezone: true,
    }),

    nextCheckAt: timestamp("next_check_at", {
      withTimezone: true,
    }),

    // Tenant resource association
    tenantAssociatedAt: timestamp("tenant_associated_at", {
      withTimezone: true,
    }),

    // AWS resource creation
    sesCreatedAt: timestamp("ses_created_at", {
      withTimezone: true,
    }),

    // Error recovery
    lastErrorCode: text("last_error_code"),

    lastErrorAt: timestamp("last_error_at", {
      withTimezone: true,
    }),

    // Administrative suspension
    suspendedAt: timestamp("suspended_at", {
      withTimezone: true,
    }),

    suspensionReason: text("suspension_reason"),

    // Timestamps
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
    index("domain_organization_idx").on(table.organizationId),

    index("domain_ses_tenant_idx").on(table.sesTenantId),

    index("domain_status_idx").on(table.status),

    index("domain_verification_queue_idx").on(table.status, table.nextCheckAt),

    index("domain_provisioning_status_idx").on(table.provisioningStatus),

    // Enforce tenant ownership and AWS location
    foreignKey({
      name: "domain_tenant_ownership_fk",

      columns: [
        table.sesTenantId,
        table.organizationId,
        table.region,
        table.awsAccountId,
      ],

      foreignColumns: [
        sesTenant.id,
        sesTenant.organizationId,
        sesTenant.region,
        sesTenant.awsAccountId,
      ],
    }).onDelete("restrict"),

    // Store canonical lowercase domain names
    check(
      "domain_lowercase_check",
      sql`${table.domain} = lower(${table.domain})`,
    ),

    check(
      "domain_length_check",
      sql`char_length(${table.domain}) between 3 and 253`,
    ),
  ],
);

export type Domain = typeof domain.$inferSelect;

export type NewDomain = typeof domain.$inferInsert;
