CREATE TYPE "configuration_set_purpose" AS ENUM('transactional', 'marketing');--> statement-breakpoint
CREATE TYPE "dns_verification_status" AS ENUM('not_started', 'pending', 'success', 'failed', 'temporary_failure');--> statement-breakpoint
CREATE TYPE "domain_status" AS ENUM('pending', 'provisioning', 'verified', 'failed', 'temporary_failure', 'deleting', 'suspended');--> statement-breakpoint
CREATE TYPE "mail_from_behavior" AS ENUM('reject_message', 'use_default_value');--> statement-breakpoint
CREATE TYPE "provisioning_status" AS ENUM('pending', 'provisioning', 'active', 'failed', 'deleting');--> statement-breakpoint
CREATE TABLE "account" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" uuid NOT NULL,
	"active_organization_id" text
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invitation" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"organization_id" uuid NOT NULL,
	"email" text NOT NULL,
	"role" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"inviter_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "member" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"organization_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"created_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organization" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"name" text NOT NULL,
	"slug" text NOT NULL UNIQUE,
	"logo" text,
	"created_at" timestamp NOT NULL,
	"metadata" text
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"phone_number" text UNIQUE,
	"phone_number_verified" boolean
);
--> statement-breakpoint
CREATE TABLE "configuration_set" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"name" text NOT NULL,
	"arn" text UNIQUE,
	"region" text NOT NULL,
	"aws_account_id" text NOT NULL,
	"purpose" "configuration_set_purpose" NOT NULL,
	"status" "provisioning_status" DEFAULT 'pending'::"provisioning_status" NOT NULL,
	"sending_enabled" boolean DEFAULT true NOT NULL,
	"reputation_metrics_enabled" boolean DEFAULT true NOT NULL,
	"dedicated_ip_pool" text,
	"last_synced_at" timestamp with time zone,
	"last_error_code" text,
	"last_error_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "domain" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"organization_id" uuid NOT NULL,
	"ses_tenant_id" uuid,
	"domain" text NOT NULL UNIQUE,
	"region" text NOT NULL,
	"aws_account_id" text NOT NULL,
	"ses_identity_arn" text UNIQUE,
	"status" "domain_status" DEFAULT 'pending'::"domain_status" NOT NULL,
	"provisioning_status" "provisioning_status" DEFAULT 'pending'::"provisioning_status" NOT NULL,
	"dkim_selector" text DEFAULT 'agniport' NOT NULL,
	"dkim_public_key" text NOT NULL,
	"dkim_encrypted_private_key" text,
	"dkim_signing_enabled" boolean DEFAULT false NOT NULL,
	"dkim_status" "dns_verification_status" DEFAULT 'not_started'::"dns_verification_status" NOT NULL,
	"dkim_verified_at" timestamp with time zone,
	"mail_from_domain" text NOT NULL,
	"mail_from_behavior" "mail_from_behavior" DEFAULT 'reject_message'::"mail_from_behavior" NOT NULL,
	"mail_from_status" "dns_verification_status" DEFAULT 'not_started'::"dns_verification_status" NOT NULL,
	"mail_from_verified_at" timestamp with time zone,
	"spf_status" "dns_verification_status" DEFAULT 'not_started'::"dns_verification_status" NOT NULL,
	"dmarc_status" "dns_verification_status" DEFAULT 'not_started'::"dns_verification_status" NOT NULL,
	"ses_verification_status" text,
	"ses_verified_for_sending" boolean DEFAULT false NOT NULL,
	"verified_for_sending" boolean DEFAULT false NOT NULL,
	"sending_enabled" boolean DEFAULT true NOT NULL,
	"verified_at" timestamp with time zone,
	"last_checked_at" timestamp with time zone,
	"next_check_at" timestamp with time zone,
	"tenant_associated_at" timestamp with time zone,
	"ses_created_at" timestamp with time zone,
	"last_error_code" text,
	"last_error_at" timestamp with time zone,
	"suspended_at" timestamp with time zone,
	"suspension_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "domain_lowercase_check" CHECK ("domain" = lower("domain")),
	CONSTRAINT "domain_length_check" CHECK (char_length("domain") between 3 and 253)
);
--> statement-breakpoint
CREATE TABLE "ses_tenant_configuration_set" (
	"ses_tenant_id" uuid,
	"configuration_set_id" uuid,
	"region" text NOT NULL,
	"aws_account_id" text NOT NULL,
	"status" "provisioning_status" DEFAULT 'pending'::"provisioning_status" NOT NULL,
	"associated_at" timestamp with time zone,
	"last_error_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ses_tenant_configuration_set_pkey" PRIMARY KEY("ses_tenant_id","configuration_set_id")
);
--> statement-breakpoint
CREATE TABLE "ses_tenant" (
	"id" uuid PRIMARY KEY DEFAULT pg_catalog.gen_random_uuid(),
	"organization_id" uuid NOT NULL,
	"aws_tenant_id" text UNIQUE,
	"tenant_name" text NOT NULL,
	"tenant_arn" text UNIQUE,
	"region" text NOT NULL,
	"aws_account_id" text NOT NULL,
	"status" "provisioning_status" DEFAULT 'pending'::"provisioning_status" NOT NULL,
	"sending_status" text,
	"last_error_code" text,
	"last_error_at" timestamp with time zone,
	"aws_created_at" timestamp with time zone,
	"last_synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "Account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "Session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "Verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
CREATE INDEX "invitation_organizationId_idx" ON "invitation" ("organization_id");--> statement-breakpoint
CREATE INDEX "invitation_email_idx" ON "invitation" ("email");--> statement-breakpoint
CREATE INDEX "member_organizationId_idx" ON "member" ("organization_id");--> statement-breakpoint
CREATE INDEX "member_userId_idx" ON "member" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "configuration_set_name_uidx" ON "configuration_set" ("name","region","aws_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "configuration_set_location_uidx" ON "configuration_set" ("id","region","aws_account_id");--> statement-breakpoint
CREATE INDEX "domain_organization_idx" ON "domain" ("organization_id");--> statement-breakpoint
CREATE INDEX "domain_ses_tenant_idx" ON "domain" ("ses_tenant_id");--> statement-breakpoint
CREATE INDEX "domain_status_idx" ON "domain" ("status");--> statement-breakpoint
CREATE INDEX "domain_verification_queue_idx" ON "domain" ("status","next_check_at");--> statement-breakpoint
CREATE INDEX "domain_provisioning_status_idx" ON "domain" ("provisioning_status");--> statement-breakpoint
CREATE INDEX "tenant_config_set_configuration_idx" ON "ses_tenant_configuration_set" ("configuration_set_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ses_tenant_org_region_account_uidx" ON "ses_tenant" ("organization_id","region","aws_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ses_tenant_name_region_account_uidx" ON "ses_tenant" ("tenant_name","region","aws_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ses_tenant_location_uidx" ON "ses_tenant" ("id","region","aws_account_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ses_tenant_ownership_uidx" ON "ses_tenant" ("id","organization_id","region","aws_account_id");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_inviter_id_user_id_fkey" FOREIGN KEY ("inviter_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "member" ADD CONSTRAINT "member_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "domain" ADD CONSTRAINT "domain_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "domain" ADD CONSTRAINT "domain_tenant_ownership_fk" FOREIGN KEY ("ses_tenant_id","organization_id","region","aws_account_id") REFERENCES "ses_tenant"("id","organization_id","region","aws_account_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "ses_tenant_configuration_set" ADD CONSTRAINT "ses_tenant_configuration_set_ses_tenant_id_ses_tenant_id_fkey" FOREIGN KEY ("ses_tenant_id") REFERENCES "ses_tenant"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "ses_tenant_configuration_set" ADD CONSTRAINT "tenant_config_set_location_fk" FOREIGN KEY ("configuration_set_id","region","aws_account_id") REFERENCES "configuration_set"("id","region","aws_account_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "ses_tenant_configuration_set" ADD CONSTRAINT "tenant_config_set_tenant_location_fk" FOREIGN KEY ("ses_tenant_id","region","aws_account_id") REFERENCES "ses_tenant"("id","region","aws_account_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "ses_tenant" ADD CONSTRAINT "ses_tenant_organization_id_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization"("id") ON DELETE RESTRICT;
