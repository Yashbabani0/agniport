# Account emails

Better Auth uses `sendEmail()` for verification, sign-in and password-reset OTPs,
password-reset links, and organization invitations. Verification uses a six-digit OTP (five-minute expiry)
instead of a link, matching the sign-up form. New codes replace previous codes.

Configure these server environment variables:

```dotenv
EMAIL_PROVIDER=resend
EMAIL_FROM="AgniPort <no-reply@your-verified-domain.com>"
RESEND_API_KEY=your-resend-api-key
```

The sender domain must have sending enabled in Resend. Never expose these values
through `NEXT_PUBLIC_` variables. The local `.env` is ignored by Git; configure
these variables separately in your deployment environment.

`templates.ts` owns the HTML and plain-text content. Its inline palette matches
`app/globals.css`; email clients cannot load the dashboard's Tailwind stylesheet.
The layout uses presentation tables, system fonts, and a hidden preview line.
Invitations reuse the same dark/coral layout, include the organization and role,
and provide an accept button plus a copyable fallback URL. Every email includes
both branded HTML and a plain-text alternative for clients that prefer it.

To change delivery services, implement `EmailProvider` in `providers/`, register
it in `send.ts`, and set `EMAIL_PROVIDER`. Templates and auth callbacks stay the
same. Delivery failures throw instead of being silently treated as successful.

Run the isolated delivery/template tests with:

```sh
bun test lib/email/email.test.ts
```

References: [Better Auth OTP](https://better-auth.com/docs/plugins/email-otp),
[password reset](https://better-auth.com/docs/authentication/email-password),
[Resend send API](https://resend.com/docs/api-reference/emails/send-email).
