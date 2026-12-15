import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "../../config/env";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const VERSION = "v1";

const encryptionKey: Buffer = Buffer.from(env.DOMAIN_KEY_ENCRYPTION_KEY, "hex");

export function encrypt(value: string, context: string): string {
  const iv = randomBytes(IV_LENGTH);

  const cipher = createCipheriv(ALGORITHM, encryptionKey, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  cipher.setAAD(Buffer.from(context, "utf8"));

  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    VERSION,
    iv.toString("base64"),
    authTag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export function decrypt(encryptedValue: string, context: string): string {
  const parts = encryptedValue.split(":");

  if (parts.length !== 4) {
    throw new Error("Invalid encrypted value format");
  }

  const [version, encodedIv, encodedAuthTag, encodedData] = parts;

  if (version !== VERSION || !encodedIv || !encodedAuthTag || !encodedData) {
    throw new Error("Invalid encrypted value");
  }

  const iv = Buffer.from(encodedIv, "base64");

  const authTag = Buffer.from(encodedAuthTag, "base64");

  const encryptedData = Buffer.from(encodedData, "base64");

  if (iv.length !== IV_LENGTH || authTag.length !== AUTH_TAG_LENGTH) {
    throw new Error("Invalid encryption metadata");
  }

  const decipher = createDecipheriv(ALGORITHM, encryptionKey, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });

  decipher.setAAD(Buffer.from(context, "utf8"));
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encryptedData),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
