# Apologetics Database

The Apologetics Database is a structured, citation-backed Christian apologetics reference. Its entries collect manuscript, archaeological, historical, medical, scientific, and philosophical evidence, together with answers to common objections and comparisons with other worldviews. Each entry uses primary sources, a strength rating, the critical view, and an explicit statement of why the item matters for the Christian claim.

Built by Matthew Tucker, DO, with Grok.

**Live site:** https://respirdoc.github.io/apologetics-database/

This repository is a public snapshot of the private source. The live site is deployed from that private repository, by GitHub Pages on its `main` branch.

## Tech stack

From [`package.json`](package.json):

- [Vite](https://vite.dev/) 8 and TypeScript 5
- React 19
- [TanStack Router](https://tanstack.com/router) and TanStack Start
- Tailwind CSS 4
- Markdown entries rendered with [`marked`](https://marked.js.org/)

## How content is organized

The Markdown files in [`src/content/`](src/content/) are the database. Collection files use the `01`–`15` names in that folder (for example `01-Manuscripts.md`, `02-Historical-Jesus-Resurrection.md`, `12-Islam.md`). The required entry shape is [`src/content/TEMPLATE.md`](src/content/TEMPLATE.md). Taxonomy notes are in [`MASTER.md`](MASTER.md).

The site reads those files onto routes:

- `/c/<collection>/<slug>/` is one entry
- `/c/<collection>/` is the collection
- `/discoveries` lists entries marked Emerging
- `/sources` is the bibliography (`src/content/10-Bibliography-Index.md`)

| Section | Collections |
|---|---|
| Does God exist? | Science, Philosophy, Miracles |
| Is the Bible reliable? | Manuscripts, Archaeology, Prophecy |
| Did Jesus rise? | Jesus and the Resurrection, Medical |
| Objections | Criticisms |
| Other worldviews | Islam, Judaism, Latter-day Saints, Eastern religions and secular humanism |

## Local development

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:8080`.

The static build used for GitHub Pages:

```bash
GITHUB_PAGES=true VITE_AUTH_ENABLED=false npm run build:pages
```

`npm run build` is the non-Pages production build (Vite, then the database migration step).
