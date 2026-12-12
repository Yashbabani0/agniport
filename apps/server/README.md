# server

To install dependencies:

```bash
bun install
```

To develop with automatic restarts when files change:

```bash
bun run dev
```

To start without watching:

```bash
bun run start
```

Both scripts run `src/index.ts` with `PORT=3002`. Read `process.env.PORT`
when adding the server's listener. The entry point is currently empty, so no
HTTP server listens until you add the code.

This project was created using `bun init` in bun v1.3.13. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
