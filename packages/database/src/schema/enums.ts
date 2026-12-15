import { pgEnum } from "drizzle-orm/pg-core";

// Internal AWS resource lifecycle
export const provisioningStatusEnum = pgEnum("provisioning_status", [
  "pending",
  "provisioning",
  "active",
  "failed",
  "deleting",
]);

// Domain lifecycle
export const domainStatusEnum = pgEnum("domain_status", [
  "pending",
  "provisioning",
  "verified",
  "failed",
  "temporary_failure",
  "deleting",
  "suspended",
]);

// DNS verification status
export const dnsVerificationStatusEnum = pgEnum("dns_verification_status", [
  "not_started",
  "pending",
  "success",
  "failed",
  "temporary_failure",
]);

// Configuration set purpose
export const configurationSetPurposeEnum = pgEnum("configuration_set_purpose", [
  "transactional",
  "marketing",
]);

// MAIL FROM fallback behaviour
export const mailFromBehaviorEnum = pgEnum("mail_from_behavior", [
  "reject_message",
  "use_default_value",
]);
