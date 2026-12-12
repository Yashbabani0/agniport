# web

This is a Next.js application generated with
[Create Fumadocs](https://github.com/fuma-nama/fumadocs).

Run development server:

```bash
npm run dev
# or
pnpm dev
# or
yarn dev
```

Open http://localhost:3001 with your browser to see the result.

## Explore

In the project, you can see:

- `lib/source.ts`: Code for content source adapter, [`loader()`](https://fumadocs.dev/docs/headless/source-api) provides the interface to access your content.
- `lib/layout.shared.tsx`: Shared options for layouts, optional but preferred to keep.

| Route                     | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `app/(home)`              | The route group for your landing page and other pages. |
| `app/docs`                | The documentation layout and pages.                    |
| `app/api/search/route.ts` | The Route Handler for search.                          |

### AgniPort website

The marketing website lives in `app/(home)`, including `/pricing`, `/about`,
`/contact`, `/changelog`, and the four legal pages. Its layout supplies the navbar,
footer, Geist fonts, and scoped `marketing.css`. Documentation keeps its existing
layout, MDX content, search, and shared root provider.

Update the website content in `config/`, `content/changelog/entries.ts`, and
`content/legal/documents.ts`. Navigation lives in `lib/navigation.ts`. The Documentation
link opens the local `/docs`; the API Reference remains marked as coming soon.

Optional `NEXT_PUBLIC_*` environment settings in `config/site.ts` control the
launch status, dashboard, sign-up, and API reference URLs. Contact addresses and
categories live in `config/contact.ts`. The site keeps its prelaunch defaults and
legal drafts. Set `CONTACT_WEBHOOK_URL` to enable the contact form, or configure
public contact addresses to show email links. Run `bun run dev`, `bun run lint`,
or `bun run build` from this directory.

### Fumadocs MDX

Collections are defined with the [Macro API](https://fumadocs.dev/docs/mdx/macro) in `lib/source.ts`.

Read the [Introduction](https://fumadocs.dev/docs/mdx) for further details.

## Learn More

To learn more about Next.js and Fumadocs, take a look at the following
resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js
  features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [Fumadocs](https://fumadocs.dev) - learn about Fumadocs
