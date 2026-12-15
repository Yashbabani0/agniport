import { describe, expect, test } from "bun:test";
import { encrypt, decrypt } from "../utils/crypto/encryption";

describe("AES-256-GCM encryption", () => {
  const value = "test-dkim-private-key";

  const context = "dkim:test-org:test-domain";

  test("encrypts a plaintext value", () => {
    const encrypted = encrypt(value, context);

    expect(encrypted).not.toBe(value);
    expect(encrypted.startsWith("v1:")).toBe(true);
  });

  test("decrypts an encrypted value", () => {
    const encrypted = encrypt(value, context);

    const decrypted = decrypt(encrypted, context);

    expect(decrypted).toBe(value);
  });

  test("generates different ciphertexts", () => {
    const first = encrypt(value, context);
    const second = encrypt(value, context);

    expect(first).not.toBe(second);
  });

  test("rejects an invalid encrypted format", () => {
    expect(() => {
      decrypt("invalid-format", context);
    }).toThrow();
  });

  test("rejects an incorrect context", () => {
    const encrypted = encrypt(value, context);

    expect(() => {
      decrypt(encrypted, "dkim:another-org:another-domain");
    }).toThrow();
  });

  test("rejects tampered ciphertext", () => {
    const encrypted = encrypt(value, context);

    const [version, iv, tag, data] = encrypted.split(":");

    const bytes = Buffer.from(data!, "base64");

    bytes[0] = bytes[0]! ^ 1;

    const tampered = [version, iv, tag, bytes.toString("base64")].join(":");

    expect(() => {
      decrypt(tampered, context);
    }).toThrow();
  });
});
