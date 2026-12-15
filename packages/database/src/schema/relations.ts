import { defineRelations } from "drizzle-orm";
import {
  user,
  Session,
  Account,
  Verification,
  organization,
  member,
  invitation,
} from "./auth-schema";
import { sesTenant } from "./ses-tenant";
import { domain } from "./domain";
import { configurationSet } from "./configuration-set";
import { sesTenantConfigurationSet } from "./ses-tenant-configuration-set";

export const relations = defineRelations(
  {
    user,
    Session,
    Account,
    Verification,
    organization,
    member,
    invitation,
    sesTenant,
    domain,
    configurationSet,
    sesTenantConfigurationSet,
  },

  (r) => ({
    // Better Auth relations
    user: {
      Sessions: r.many.Session({
        from: r.user.id,
        to: r.Session.userId,
      }),

      Accounts: r.many.Account({
        from: r.user.id,
        to: r.Account.userId,
      }),

      members: r.many.member({
        from: r.user.id,
        to: r.member.userId,
      }),

      invitations: r.many.invitation({
        from: r.user.id,
        to: r.invitation.inviterId,
      }),
    },

    Session: {
      user: r.one.user({
        from: r.Session.userId,
        to: r.user.id,
        optional: false,
      }),
    },

    Account: {
      user: r.one.user({
        from: r.Account.userId,
        to: r.user.id,
        optional: false,
      }),
    },

    organization: {
      members: r.many.member({
        from: r.organization.id,
        to: r.member.organizationId,
      }),

      invitations: r.many.invitation({
        from: r.organization.id,
        to: r.invitation.organizationId,
      }),

      // AgniPort relations
      domains: r.many.domain({
        from: r.organization.id,
        to: r.domain.organizationId,
      }),

      sesTenants: r.many.sesTenant({
        from: r.organization.id,
        to: r.sesTenant.organizationId,
      }),
    },

    member: {
      organization: r.one.organization({
        from: r.member.organizationId,
        to: r.organization.id,
        optional: false,
      }),

      user: r.one.user({
        from: r.member.userId,
        to: r.user.id,
        optional: false,
      }),
    },

    invitation: {
      organization: r.one.organization({
        from: r.invitation.organizationId,
        to: r.organization.id,
        optional: false,
      }),

      user: r.one.user({
        from: r.invitation.inviterId,
        to: r.user.id,
        optional: false,
      }),
    },

    // SES tenant relations
    sesTenant: {
      organization: r.one.organization({
        from: r.sesTenant.organizationId,
        to: r.organization.id,
        optional: false,
      }),

      domains: r.many.domain({
        from: r.sesTenant.id,
        to: r.domain.sesTenantId,
      }),

      configurationSets: r.many.sesTenantConfigurationSet({
        from: r.sesTenant.id,
        to: r.sesTenantConfigurationSet.sesTenantId,
      }),
    },

    // Domain relations
    domain: {
      organization: r.one.organization({
        from: r.domain.organizationId,
        to: r.organization.id,
        optional: false,
      }),

      sesTenant: r.one.sesTenant({
        from: r.domain.sesTenantId,
        to: r.sesTenant.id,
      }),
    },

    // Configuration set relations
    configurationSet: {
      tenants: r.many.sesTenantConfigurationSet({
        from: r.configurationSet.id,
        to: r.sesTenantConfigurationSet.configurationSetId,
      }),
    },

    // Association relations
    sesTenantConfigurationSet: {
      sesTenant: r.one.sesTenant({
        from: r.sesTenantConfigurationSet.sesTenantId,
        to: r.sesTenant.id,
        optional: false,
      }),

      configurationSet: r.one.configurationSet({
        from: r.sesTenantConfigurationSet.configurationSetId,
        to: r.configurationSet.id,
        optional: false,
      }),
    },
  }),
);
