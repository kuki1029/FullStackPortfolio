# Blog maintenance

Use npm and Node 22.23.4+ (Docker uses Node 24).

## Add an article

Create `src/content/blog/my-post.md`; its URL is `/blog/my-post/`.

```markdown
---
title: "Post title"
description: "Short, accurate summary."
published: 2026-11-21
draft: true
---

Article text. Use ## headings for the automatic table of contents.
```

- `npm ci` then `npm run dev` to preview. Drafts appear locally; local pages are `noindex`.
- Publish with `draft: false` and a date that is not in the future, then rebuild and deploy. Future dates need a later rebuild; there is no scheduler.
- Optional `updated: YYYY-MM-DD` records a substantial revision. Dates display in UTC. Keep slugs stable; add a redirect if one changes.

## Maintain

- Run `npm test -- --run` and `npm run build`; deploy `dist/`. `npm run preview` shows production output without drafts.
- Author/social identity: `src/lib/site.ts`. Domain: `astro.config.mjs` and `public/robots.txt`.
- Shared SEO/social/schema: `src/layouts/Base.astro`; article schema: `src/pages/blog/[...id].astro`; social image: `public/social-card.png`.
- Sitemap, RSS, and optional `/llms.txt` update at build time; drafts/future posts are excluded. Preserve `getPosts(false)` for discovery feeds.
- Keep `nginx.conf` for static routes and real 404s. The existing main-branch workflow builds/pushes the Docker image.
- Keep reading pages free of client islands, defer nonessential animations, and preserve gzip plus immutable asset caching. The retired `/hireme` URL redirects home through Nginx.
- After launch, verify Search Console/Bing and submit `/sitemap-index.xml`. Write original, sourced articles; metadata cannot guarantee rankings or AI citations.
- Tests check HTML landmarks/headings, accessible names, duplicate IDs, structural axe rules, social previews, and publishing/indexing rules. Browser QA is still needed for contrast, keyboard interactions, and mobile layouts; automated checks are not a full WCAG audit.
