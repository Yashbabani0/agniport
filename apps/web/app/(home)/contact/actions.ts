"use server";

import { emptyValues, parseContact, type ContactState } from "./schema";

/** Success is returned only when the configured endpoint answers with a 2xx. */
export async function sendContact(_prev: ContactState, data: FormData): Promise<ContactState> {
  const { values, errors } = parseContact(data);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors, values };

  const endpoint = process.env.CONTACT_WEBHOOK_URL;
  // Honeypot: people never see this field. Report failure, not a false success.
  if (!endpoint || String(data.get("website") ?? "") !== "") return { status: "error", errors: {}, values };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Contact endpoint returned ${res.status}`);
    return { status: "success", errors: {}, values: emptyValues };
  } catch (error) {
    console.error("Contact submission failed", error instanceof Error ? error.message : error);
    return { status: "error", errors: {}, values };
  }
}
