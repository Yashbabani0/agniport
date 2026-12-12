import { siteConfig } from "@/config/site";

const path = siteConfig.emailEndpoint;

/**
 * Illustrative only. The production contract is not final, so the host comes from
 * an environment variable and no SDK is implied.
 */
export const snippets = [
  {
    id: "javascript",
    label: "JavaScript",
    note: "Uses the built-in fetch in Node.js, with no package to install.",
    code: `const res = await fetch(\`\${process.env.AGNIPORT_API_URL}${path}\`, {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.AGNIPORT_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from: "hello@yourdomain.example",
    to: ["user@example.com"],
    subject: "Verify your email",
    html: "<p>Your code is 123456.</p>",
  }),
});

const email = await res.json();`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    note: "Declare the request and response shapes your application relies on.",
    code: `interface SendEmail {
  from: string;
  to: string[];
  subject: string;
  html: string;
}

const message: SendEmail = {
  from: "hello@yourdomain.example",
  to: ["user@example.com"],
  subject: "Verify your email",
  html: "<p>Your code is 123456.</p>",
};

const res = await fetch(\`\${process.env.AGNIPORT_API_URL}${path}\`, {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.AGNIPORT_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(message),
});
if (!res.ok) throw new Error(\`Send failed: \${res.status}\`);`,
  },
  {
    id: "python",
    label: "Python",
    note: "A plain HTTP call using the requests library.",
    code: `import os
import requests

res = requests.post(
    os.environ["AGNIPORT_API_URL"] + "${path}",
    headers={"Authorization": "Bearer " + os.environ["AGNIPORT_API_KEY"]},
    json={
        "from": "hello@yourdomain.example",
        "to": ["user@example.com"],
        "subject": "Verify your email",
        "html": "<p>Your code is 123456.</p>",
    },
    timeout=10,
)
res.raise_for_status()`,
  },
  {
    id: "curl",
    label: "cURL",
    note: "Try the request shape from a terminal.",
    code: `curl -X POST "$AGNIPORT_API_URL${path}" \\
  -H "Authorization: Bearer $AGNIPORT_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "hello@yourdomain.example",
    "to": ["user@example.com"],
    "subject": "Verify your email",
    "html": "<p>Your code is 123456.</p>"
  }'`,
  },
] as const;

export const exampleResponse = `{
  "id": "msg_example_01",
  "status": "queued"
}`;
