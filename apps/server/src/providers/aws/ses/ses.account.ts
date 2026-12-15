import {
  GetAccountCommand,
  type GetAccountCommandOutput,
} from "@aws-sdk/client-sesv2";
import { sesClient } from "./ses.client";
import { mapSesError } from "./ses.errors";
import { env } from "../../../config/env";

export interface SesAccountStatus {
  region: string;
  productionAccessEnabled: boolean;
  sendingEnabled: boolean;
  enforcementStatus: string | null;

  quota: {
    max24HourSend: number | null;
    maxSendRate: number | null;
    sentLast24Hours: number | null;
  };

  checkedAt: string;
}

export async function getSesAccountStatus(): Promise<SesAccountStatus> {
  try {
    const command = new GetAccountCommand({});

    const response: GetAccountCommandOutput = await sesClient.send(command);

    return {
      region: env.AWS_REGION,

      productionAccessEnabled: response.ProductionAccessEnabled ?? false,

      sendingEnabled: response.SendingEnabled ?? false,

      enforcementStatus: response.EnforcementStatus ?? null,

      quota: {
        max24HourSend: response.SendQuota?.Max24HourSend ?? null,

        maxSendRate: response.SendQuota?.MaxSendRate ?? null,

        sentLast24Hours: response.SendQuota?.SentLast24Hours ?? null,
      },

      checkedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw mapSesError(error);
  }
}
