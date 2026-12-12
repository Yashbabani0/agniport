import { dashClient, sentinelClient } from "@better-auth/infra/client";
import {
  emailOTPClient,
  lastLoginMethodClient,
  oneTapClient,
  organizationClient,
  phoneNumberClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [
    organizationClient(),
    lastLoginMethodClient({
      cookieName: "last-login-method",
    }),
    phoneNumberClient(),
    emailOTPClient(),
    oneTapClient({
      clientId: "",
      autoSelect: false,
      cancelOnTapOutside: true,
      context: "signin",
      promptOptions: {
        baseDelay: 1000,
        maxAttempts: 5,
      },
    }),
    sentinelClient({
      sentinelHeaders: "modern",
      autoSolveChallenge: true,
    }),
    dashClient(),
  ],
});
