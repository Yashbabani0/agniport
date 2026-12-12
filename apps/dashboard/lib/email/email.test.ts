import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { otpEmail, passwordResetEmail, invitationEmail } from "./templates";
import { sendEmail } from "./send";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of ["EMAIL_PROVIDER", "EMAIL_FROM", "RESEND_API_KEY"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

test("OTP purposes have matching HTML/text and escaped content", () => {
  for (const purpose of [
    "email-verification",
    "sign-in",
    "forget-password",
    "change-email",
  ] as const) {
    const email = otpEmail("123456", purpose);
    assert.ok(email.html.includes("123456"));
    assert.ok(email.text.includes("123456"));
    assert.ok(email.text.includes("5 minutes"));
    assert.ok(email.html.includes("#100d0d"));
  }
  assert.ok(
    !otpEmail("<script>", "email-verification").html.includes("<script>"),
  );
  assert.throws(() => passwordResetEmail("javascript:alert(1)"));
  const reset = passwordResetEmail(
    'https://example.com/reset?token=a&next="x"',
  );
  assert.ok(reset.html.includes("&amp;next=&quot;x&quot;"));
  assert.ok(reset.text.includes("1 hour"));
});

test("delivery passes provider-neutral content to Resend", async () => {
  process.env.EMAIL_PROVIDER = "resend";
  process.env.EMAIL_FROM = "AgniPort <no-reply@example.com>";
  process.env.RESEND_API_KEY = "test-key";
  let calls = 0;
  globalThis.fetch = (async (url, init) => {
    calls++;
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(init?.method, "POST");
    assert.deepEqual(JSON.parse(String(init?.body)), {
      ...otpEmail("123456", "email-verification"),
      from: process.env.EMAIL_FROM,
      to: "recipient@example.com",
    });
    return Response.json({ id: "test-email" });
  }) as typeof fetch;
  await sendEmail(
    "recipient@example.com",
    otpEmail("123456", "email-verification"),
  );
  assert.equal(calls, 1);
});

test("team invitations share the branded HTML layout with safe content and a matching text fallback", async () => {
  const invitation = invitationEmail({
    organizationName: "Team <North> & South",
    inviterName: "Alex <script>",
    role: "admin",
    url: 'https://example.com/accept-invitation?invitationId=abc&next="x"',
  });
  assert.ok(invitation.html.startsWith("<!doctype html>"));
  for (const token of [
    "#100d0d",
    "#1b1514",
    "#ff6249",
    "Accept invitation",
    "Admin",
    "7 days",
  ])
    assert.ok(invitation.html.includes(token));
  assert.ok(invitation.html.includes("Team &lt;North&gt; &amp; South"));
  assert.ok(!invitation.html.includes("<script>"));
  assert.ok(invitation.html.includes("&amp;next=&quot;x&quot;"));
  assert.ok(!invitation.html.includes("account security email"));
  assert.ok(invitation.text.includes("Organization: Team <North> & South"));
  assert.ok(invitation.text.includes("Role: Admin"));
  assert.throws(() =>
    invitationEmail({
      organizationName: "Team",
      inviterName: "Alex",
      role: "member",
      url: "javascript:alert(1)",
    }),
  );
  process.env.EMAIL_PROVIDER = "resend";
  process.env.EMAIL_FROM = "AgniPort <no-reply@example.com>";
  process.env.RESEND_API_KEY = "test-key";
  globalThis.fetch = (async (_url, init) => {
    const payload = JSON.parse(String(init?.body));
    assert.equal(payload.html, invitation.html);
    assert.equal(payload.text, invitation.text);
    return Response.json({ id: "test-invitation" });
  }) as typeof fetch;
  await sendEmail("invitee@example.com", invitation);
});

test("configuration and provider failures propagate without leaking email content", async () => {
  process.env.EMAIL_PROVIDER = "resend";
  delete process.env.EMAIL_FROM;
  const content = otpEmail("654321", "email-verification");
  await assert.rejects(
    sendEmail("recipient@example.com", content),
    /EMAIL_FROM/,
  );
  process.env.EMAIL_FROM = "sender@example.com";
  process.env.RESEND_API_KEY = "test-key";
  globalThis.fetch = (async () =>
    Response.json(
      { message: "sensitive body" },
      { status: 403 },
    )) as typeof fetch;
  await assert.rejects(sendEmail("recipient@example.com", content), {
    message: "Resend email delivery failed (HTTP 403)",
  });
  process.env.EMAIL_PROVIDER = "missing";
  await assert.rejects(
    sendEmail("recipient@example.com", content),
    /Unsupported email provider/,
  );
});
