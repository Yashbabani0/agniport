import { describe, expect, test } from "bun:test";
import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { generateDkimKeyPair, createDkimDnsRecord } from "../utils/crypto/dkim";
import { env } from "../config/env";

describe("DKIM key generation", () => {
  test("generates a valid RSA 2048-bit key pair", async () => {
    const dkim = await generateDkimKeyPair();

    const privateKey = createPrivateKey({
      key: Buffer.from(dkim.privateKey, "base64"),
      format: "der",
      type: "pkcs8",
    });

    const publicKey = createPublicKey({
      key: Buffer.from(dkim.publicKey, "base64"),
      format: "der",
      type: "spki",
    });

    expect(privateKey.asymmetricKeyType).toBe("rsa");

    expect(privateKey.asymmetricKeyDetails?.modulusLength).toBe(2048);

    expect(publicKey.asymmetricKeyType).toBe("rsa");

    expect(dkim.selector).toBe(env.SES_DKIM_SELECTOR);
  });

  test("generated keys can sign and verify data", async () => {
    const dkim = await generateDkimKeyPair();

    const privateKey = createPrivateKey({
      key: Buffer.from(dkim.privateKey, "base64"),
      format: "der",
      type: "pkcs8",
    });

    const publicKey = createPublicKey({
      key: Buffer.from(dkim.publicKey, "base64"),
      format: "der",
      type: "spki",
    });

    const message = Buffer.from("AgniPort DKIM test");

    const signature = sign("sha256", message, privateKey);

    const valid = verify("sha256", message, publicKey, signature);

    expect(valid).toBe(true);
  });

  test("generates unique keys for each domain", async () => {
    const first = await generateDkimKeyPair();
    const second = await generateDkimKeyPair();

    expect(first.publicKey).not.toBe(second.publicKey);
    expect(first.privateKey).not.toBe(second.privateKey);
  });

  test("creates the correct DKIM DNS record", () => {
    const record = createDkimDnsRecord(
      "example.com",
      "agniport",
      "example-public-key",
    );

    expect(record).toEqual({
      type: "TXT",
      name: "agniport._domainkey.example.com",
      value: "v=DKIM1; k=rsa; p=example-public-key",
      ttl: 3600,
    });
  });
});
