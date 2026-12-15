import { generateKeyPair } from "node:crypto";
import { promisify } from "node:util";
import { env } from "../../config/env";

const generateKeyPairAsync = promisify(generateKeyPair);

export interface DkimKeyPair {
  selector: string;
  publicKey: string;
  privateKey: string;
}

export async function generateDkimKeyPair(): Promise<DkimKeyPair> {
  const { publicKey, privateKey } = await generateKeyPairAsync("rsa", {
    modulusLength: 2048,
    publicExponent: 0x10001,

    publicKeyEncoding: {
      type: "spki",
      format: "der",
    },

    privateKeyEncoding: {
      type: "pkcs8",
      format: "der",
    },
  });

  return {
    selector: env.SES_DKIM_SELECTOR,
    publicKey: publicKey.toString("base64"),
    privateKey: privateKey.toString("base64"),
  };
}

export interface DkimDnsRecord {
  type: "TXT";
  name: string;
  value: string;
  ttl: number;
}

export function createDkimDnsRecord(
  domain: string,
  selector: string,
  publicKey: string,
): DkimDnsRecord {
  return {
    type: "TXT",
    name: `${selector}._domainkey.${domain}`,
    value: `v=DKIM1; k=rsa; p=${publicKey}`,
    ttl: 3600,
  };
}
