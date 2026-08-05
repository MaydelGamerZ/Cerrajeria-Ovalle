# Vercel Setup

This project is a private Next.js application and uses Vercel's native Next.js detection. Host redirects are defined in `next.config.ts`; `vercel.json` keeps the framework declaration.

## Production domain

The canonical production domain is `https://www.cerrajeria-ovalle.online/`. The application permanently redirects `cerrajeria-ovalle.online` over HTTP or HTTPS to the HTTPS `www` host, and redirects HTTP requests for `www.cerrajeria-ovalle.online` to HTTPS while preserving paths and query parameters. Add both `.online` domains in Vercel Project Settings > Domains.

DNS records and domain verification must be completed in the DNS provider and Vercel account. Do not point SEO metadata at a deployment URL.

## Local verification

Run these commands from the repository root:

```powershell
npm run check
npm run typecheck
npx vercel --version
```

If `npm ci` fails with `EPERM` while unlinking a file under `node_modules`, first identify the exact process tree whose command line points to this repository. Stop that project-only dev tree gracefully from its owning terminal when possible; use `Stop-Process` only for confirmed project PIDs as a last resort, then verify those PIDs and their descendants are gone before retrying. Do not stop processes by executable name, do not use global termination commands, and do not delete project source files. This is a local Windows file-lock issue, not an application configuration error.

The dependency tree is already installed and matches the lockfile; no missing dependency required installation.

## Vercel CLI checks

The following commands are safe, non-deploying checks:

```powershell
$env:CI = "1"
npx vercel --version
npx vercel project ls
```

`vercel project ls` requires an authenticated CLI session and lists projects only; it does not link or deploy a repository. `vercel build` requires local Vercel project settings. If `.vercel` metadata is absent, the CLI may report that project settings must be retrieved first.

Current verification: `npm run check` and `npm run typecheck` pass. The application build was intentionally not executed in this workspace. No login, link, pull, deploy, or production command was run.

For an authorized local setup, provide `VERCEL_TOKEN` through the process environment without printing it and run:

```powershell
$env:CI = "1"
npx vercel pull --yes
```

Review generated `.vercel` files before sharing logs. They can contain project and organization identifiers. Never commit secrets, tokens, or sensitive environment values.

## Prohibited operations for this workspace

Do not run `vercel deploy --prod`, `vercel login`, or `vercel link` as part of verification. Deployment and account/project linking require explicit authorization and a separate change review.
