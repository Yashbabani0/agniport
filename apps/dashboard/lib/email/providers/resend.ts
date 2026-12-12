import type { EmailMessage, EmailProvider } from "../send";

export const resendProvider: EmailProvider = {
  async send(message: EmailMessage) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey)
      throw new Error("RESEND_API_KEY is required for email delivery");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      // Do not expose recipients, codes, API keys, or provider response bodies.
      throw new Error(`Resend email delivery failed (HTTP ${response.status})`);
    }
  },
};
