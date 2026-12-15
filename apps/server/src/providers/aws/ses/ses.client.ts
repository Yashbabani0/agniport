import { SESv2Client, type SESv2ClientConfig } from "@aws-sdk/client-sesv2";

import { env } from "../../../config/env";

const sesConfig: SESv2ClientConfig = {
  region: env.AWS_REGION,
  maxAttempts: 3,
  retryMode: "standard",
};

export const sesClient: SESv2Client = new SESv2Client(sesConfig);
