import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { authSchema as schema, pool as appPool } from "database";
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import {
  emailOTP,
  lastLoginMethod,
  oneTap,
  organization,
  phoneNumber,
} from "better-auth/plugins";
import { redisStorage } from "@better-auth/redis-storage";
import { Redis } from "ioredis";
import { dash, sentinel } from "@better-auth/infra";
import { sendEmail } from "./email/send";
import {
  otpEmail,
  passwordResetEmail,
  invitationEmail,
} from "./email/templates";

const DAY = 24 * 60 * 60;

const db = drizzle(new Pool({ connectionString: process.env.DATABASE_URL }), {
  schema,
});

async function organizationSeatLimit(orgId: string) {
  const result = await appPool.query(
    `SELECT p.seat_limit FROM email_plan p
    WHERE p.code=COALESCE((SELECT plan_code FROM organization_billing WHERE org_id=$1),'free')`,
    [orgId],
  );
  if (!result.rows[0])
    throw new APIError("SERVICE_UNAVAILABLE", {
      message: "Organization plans have not been configured. Contact support.",
    });
  return result.rows[0].seat_limit as number;
}

const redisURL = process.env.STORAGE_REDIS_URL;
if (!redisURL) {
  throw new Error(
    "STORAGE_REDIS_URL is required for Better Auth secondary storage",
  );
}

const globalForRedis = globalThis as typeof globalThis & {
  authRedis?: Redis;
};

const redis = globalForRedis.authRedis ?? new Redis(redisURL);

// Reuse the connection when Next.js reloads this module during development.
if (process.env.NODE_ENV !== "production") {
  globalForRedis.authRedis = redis;
}

export const auth = betterAuth({
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (
        ![
          "/organization/invite-member",
          "/organization/cancel-invitation",
        ].includes(ctx.path)
      )
        return;
      const session = await getSessionFromCtx(ctx);
      if (!session)
        throw new APIError("UNAUTHORIZED", { message: "Sign in to continue" });
      let orgId =
        ctx.body?.organizationId ?? session.session.activeOrganizationId;
      if (ctx.path === "/organization/cancel-invitation") {
        const result = await appPool.query(
          "SELECT organization_id FROM invitation WHERE id=$1",
          [ctx.body?.invitationId],
        );
        orgId = result.rows[0]?.organization_id;
      }
      const membership = await appPool.query(
        "SELECT role FROM member WHERE user_id=$1 AND organization_id=$2",
        [session.user.id, orgId ?? null],
      );
      if (membership.rows[0]?.role !== "owner")
        throw new APIError("FORBIDDEN", {
          message: "Organization owner access required",
        });
    }),
  },
  appName: "Agniport Dashboard",
  database: drizzleAdapter(db, { provider: "pg", schema }),
  baseURL: process.env.BETTER_AUTH_URL,
  basePath: "/api/auth",
  trustedOrigins: [process.env.BETTER_AUTH_URL!],
  secret: process.env.BETTER_AUTH_SECRET!,
  onAPIError: {
    errorURL: "/auth/error",
  },
  secondaryStorage: redisStorage({
    client: redis,
    keyPrefix: "better-auth",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
    onPasswordReset: async ({ user }) => {
      // Handle password reset logic, e.g., logging, notifications, etc.
    },
    sendResetPassword: async ({ user, url }) => {
      await sendEmail(user.email, passwordResetEmail(url));
    },
    resetPasswordTokenExpiresIn: 3600, // 1 hour
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    expiresIn: 3600, // 1 hour
    sendOnSignIn: true,
  },
  socialProviders: {
    google: {
      enabled: true,
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  advanced: {
    // Ip address pending
    useSecureCookies: true,
    disableCSRFCheck: false,
    disableOriginCheck: false,
    cookiePrefix: "agniport",
    cookies: {
      session_token: {
        name: "agniport_session_token",
        attributes: {
          httpOnly: true,
          secure: true,
        },
      },
    },
    defaultCookieAttributes: {
      httpOnly: true,
      secure: true,
    },
    database: {
      generateId: "uuid",
      validateSchema: true,
    },
    skipTrailingSlashes: true,
  },
  session: {
    modelName: "Session",
    cookieCache: {
      enabled: true,
      maxAge: 7 * DAY,
      strategy: "jwe" as const,
    },
    deferSessionRefresh: true,
    expiresIn: 7 * DAY,
    freshAge: DAY,
    preserveSessionInDatabase: true,
    storeSessionInDatabase: true,
    updateAge: DAY,
  },
  account: {
    modelName: "Account",
    accountLinking: {
      enabled: true,
      allowDifferentEmails: false,
      trustedProviders: ["google", "email-password"],
    },
    encryptOAuthTokens: true,
    storeAccountCookie: true,
    storeStateStrategy: "cookie",
  },
  verification: {
    modelName: "Verification",
    disableCleanup: false,
    storeIdentifier: "hashed",
    storeInDatabase: true,
  },
  rateLimit: {
    enabled: true,
    window: 10,
    max: 20,
    storage: "memory",
    modelName: "rateLimit",
  },
  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      sendVerificationOTP: async ({ email, otp, type }) => {
        await sendEmail(email, otpEmail(otp, type));
      },
      expiresIn: 300, // 5 minutes
      otpLength: 6,
      rateLimit: {
        max: 5,
        window: 60, // 1 minute, in seconds
      },
      resendStrategy: "rotate",
      sendVerificationOnSignUp: true,
      storeOTP: "hashed",
      allowedAttempts: 5,
    }),
    oneTap({ clientId: process.env.GOOGLE_CLIENT_ID as string }),
    organization({
      allowUserToCreateOrganization: true,
      requireEmailVerificationOnInvitation: true,
      creatorRole: "owner",
      cancelPendingInvitationsOnReInvite: true,
      disableOrganizationDeletion: false,
      invitationExpiresIn: 7 * 24 * 60 * 60, // 7 days, in seconds
      invitationLimit: ({ organization: org }) => organizationSeatLimit(org.id),
      membershipLimit: (_user, org) => organizationSeatLimit(org.id),
      organizationHooks: {
        beforeCreateInvitation: async ({ inviter, invitation }) => {
          const membership = await appPool.query(
            "SELECT role FROM member WHERE user_id=$1 AND organization_id=$2",
            [inviter.id, invitation.organizationId],
          );
          if (
            membership.rows[0]?.role !== "owner" ||
            !["admin", "member"].includes(invitation.role)
          ) {
            throw new APIError("FORBIDDEN", {
              message: "Only owners can invite admins or members",
            });
          }
        },
      },
      sendInvitationEmail: async ({
        id,
        email,
        organization: org,
        inviter,
        role,
      }) => {
        const url = `${process.env.BETTER_AUTH_URL}/accept-invitation?invitationId=${encodeURIComponent(id)}`;
        await sendEmail(
          email,
          invitationEmail({
            organizationName: org.name,
            inviterName: inviter.user.name,
            role,
            url,
          }),
        );
      },
    }),
    lastLoginMethod(),
    phoneNumber({
      sendOTP: async ({ phoneNumber, code }) => {
        // Send OTP to user's phone number
      },
      allowedAttempts: 3,
      callbackOnVerification: async ({ user, phoneNumber }) => {
        // Handle phone number verification logic
      },
      expiresIn: 300, // 5 minutes
      otpLength: 6,
      phoneNumberValidator: (phoneNumber) => {
        // Validate phone number format
        const phoneRegex = /^\+\d{1,3}\d{7,14}$/; // Example regex for international format
        return phoneRegex.test(phoneNumber);
      },
      sendPasswordResetOTP: async ({ phoneNumber, code }) => {
        // Send OTP for password reset to user's phone number
      },
    }),
    dash({
      apiKey: process.env.BETTER_AUTH_API_KEY,
      kvUrl: process.env.BETTER_AUTH_IDENTIFY_URL,
    }),
    sentinel({
      apiKey: process.env.BETTER_AUTH_API_KEY,
      security: {
        credentialStuffing: {
          enabled: true,
          action: "challenge", // optional default action; thresholds still drive challenge vs block
          thresholds: {
            challenge: 3, // Issue PoW challenge after 3 failures
            block: 5, // Block after 5 failures
          },
          windowSeconds: 3600, // 1 hour window
          cooldownSeconds: 900, // 15 minute cooldown after block
        },
        compromisedPassword: {
          enabled: true,
          action: "block",
          minBreachCount: 1,
        },
        staleUsers: {
          enabled: true,
          staleDays: 90, // Account considered stale after 90 days
          action: "log", // "log", "challenge", or "block"
          notifyUser: true, // Send email to user
          notifyAdmin: true, // Send email to admin
          adminEmail: process.env.LOG_MAIL,
        },
        emailValidation: {
          enabled: true,
          strictness: "medium",
          action: "block",
        },
        emailNormalization: {
          enabled: true,
        },
      },
    }),
  ],
});
