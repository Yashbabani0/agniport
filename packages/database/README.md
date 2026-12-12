# database

Shared workspace package linked to dashboard, web, server, and worker with
`"database": "workspace:*"`.

Run `bun install` from the repository root to link the package. Add shared
database code and exports in `packages/database/index.ts`, then import those
exports from `database` in any app.

The package currently exports an empty module. Database connections and schemas
can be added later. No separate build step is needed for these Bun and Next.js apps.
