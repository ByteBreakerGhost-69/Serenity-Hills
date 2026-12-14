# 15 — Deployment, Environment & Operations

## 1. Hosting strategy

Choose hosting only after inspecting the framework features, asset volume, form requirements, and budget. A managed platform compatible with the selected Next.js deployment mode is a reasonable starting point, but do not assume a provider or create an account without owner approval.

## 2. Environment files

- Keep `.env.local` out of Git.
- Commit `.env.example` with placeholder values and comments.
- Document required/optional variables.
- Validate required variables at server startup or build where appropriate.
- Do not expose server secrets through public-prefixed environment variables.

## 3. Build and preview

- Use the repository's package manager and lockfile.
- Provide a reproducible install command.
- Run lint, typecheck, tests, and production build.
- Verify production preview, not just dev server.
- Test direct navigation to nested routes.

## 4. Static and 3D asset delivery

- Configure caching for hashed immutable assets.
- Ensure GLB, KTX2, image, and video content types are served correctly.
- Consider a CDN if models/images become large.
- Use versioned asset names or immutable hashes for cache busting.
- Ensure fallback assets load even if a high-detail GLB does not.

## 5. Monitoring

For a production release, consider error monitoring and performance telemetry after privacy approval. Track failed model loads, WebGL context loss, form endpoint failures, and key route errors. Do not log sensitive form messages.

## 6. Content operations

Until a CMS exists, store content in typed data files and keep edits reviewable in Git. Maintain one source of truth for each asset and content item. Document the workflow for replacing blueprint plans and 3D assets.

## 7. Release checklist

- [ ] Owner approves project name, logo, copy, and contact details.
- [ ] Owner verifies masterplan, areas, unit mix, and facility status.
- [ ] All placeholder copy is removed or clearly marked.
- [ ] All image/model licenses have been checked.
- [ ] Form endpoint and privacy policy are approved.
- [ ] Production build passes.
- [ ] Main journeys pass e2e tests.
- [ ] Desktop/mobile browser inspection complete.
- [ ] 3D fallback and reduced-motion tested.
- [ ] Sitemap/robots/canonical metadata validated.
- [ ] Deployment target and rollback plan approved.
