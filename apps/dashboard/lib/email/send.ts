import { resendProvider } from "./providers/resend";
import type { EmailContent } from "./templates";

export type EmailMessage = EmailContent & { from: string; to: string };
export interface EmailProvider {
  send(message: EmailMessage): Promise<void>;
}

const providers: Record<string, EmailProvider> = { resend: resendProvider };

export async function sendEmail(to: string, content: EmailContent) {
  const providerName = process.env.EMAIL_PROVIDER || "resend";
  const provider = providers[providerName];
  if (!provider) throw new Error(`Unsupported email provider: ${providerName}`);
  const from = process.env.EMAIL_FROM;
  if (!from)
    throw new Error("EMAIL_FROM is required; use a verified sender address");
  await provider.send({ ...content, from, to });
}
