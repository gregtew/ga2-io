# ga2.io

Technical projects, build notes and security research by Greg Tew. A static
[Astro](https://astro.build/) site: Markdown in git, no JavaScript at all,
strict security headers, no cookies or trackers.

ga2.io is one of three independent sites. [gregtew.com](https://gregtew.com/) is the
personal hub and [magicbeardcreative.com](https://magicbeardcreative.com/) is the
business. They share links and conventions, never code or infrastructure.

## Develop

Needs Node 22.

```sh
npm ci
npm run dev        # http://localhost:4321
npm run build      # type-check and build to dist/
npm run test:a11y  # axe-core + CSP checks on every built page (after a build)
```

`npm run test:a11y` serves `dist/` with the same Content-Security-Policy as
`public/.htaccess`, so anything the production CSP would block fails here first.
It also tests search through PHP, including hostile queries.

### How search works (no JavaScript)

1. At build time, `src/pages/search/index.json.ts` writes `dist/search/index.json`:
   every note, project, security entry and Markdown page as plain text.
2. The build also writes the results page shell, `dist/search/template/index.html`,
   from `src/pages/search/template.astro`, with two markers in it.
3. On DreamHost, `GET /search/?q=…` runs `public/search/index.php`. It scores pages
   (title matches count most), escapes everything, and fills the markers.

`npm run dev` can't run PHP, so to try search locally:

```sh
npm run build
php -S localhost:8000 -t dist   # then open http://localhost:8000/search/?q=astro
```

Search only works on that PHP server (port 8000), not on `npm run dev` or `npm run preview`.
On Windows: `winget install PHP.PHP.8.4`, then open a new terminal so `php` is on the PATH.

## Write

| What | Where | Notes |
| --- | --- | --- |
| Note (blog post) | `src/content/notes/<slug>.md` | `kind`: build-log, write-up, ctf, review, til |
| Project | `src/content/projects/<slug>.md` | Problem, approach, stack, what went wrong |
| Security write-up | `src/content/security/<slug>.md` | `kind: research` requires disclosure dates |
| Plain page | `src/pages/<name>.md` | `layout: ../layouts/Page.astro` |

Front matter is validated by `src/content.config.ts`; the build fails on a missing
field. Set `draft: true` to keep an entry out of production builds.

House rules: vulnerability write-ups only after a fix or the stated disclosure window;
CTF solutions after the event closes; each post has one home across the three sites
(use `canonical` when a post's real home is elsewhere).

## Deploy

Hosting is DreamHost shared hosting (already in the bundle). `public/.htaccess` carries
the security headers, HTTPS and www redirects, and caching rules.

`.github/workflows/deploy.yml` rsyncs `dist/` over SSH after CI passes on a push to `main`
(or when run by hand from the Actions tab), once set up:

1. In DreamHost, create an SSH user that owns only the ga2.io web directory.
2. Generate a key just for this: `ssh-keygen -t ed25519 -f ga2-deploy -C ga2-deploy`,
   and add `ga2-deploy.pub` to that user's `~/.ssh/authorized_keys`.
3. In GitHub, Settings → Secrets and variables → Actions, add the secrets `DEPLOY_HOST`,
   `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_SSH_KEY` and `DEPLOY_KNOWN_HOSTS`
   (`ssh-keyscan <host>`), then the variable `DEPLOY_ENABLED` = `true`.

Moving to AWS later only changes this workflow and the headers (a CloudFront response
headers policy); content and URLs stay the same.

## Launch checklist (outside this repo)

- [ ] Registrar lock and WHOIS privacy on ga2.io; hardware-key MFA on DreamHost and GitHub.
- [ ] DNS: CAA `0 issue "letsencrypt.org"`; DNSSEC if the DNS host supports it.
- [ ] No mail on ga2.io: null MX (`MX 0 .`), `TXT "v=spf1 -all"`, `_dmarc TXT "v=DMARC1; p=reject"`.
- [ ] Turn on GitHub private vulnerability reporting (the disclosure policy points there).
- [ ] After launch: check [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory)
      for A+, then submit to [hstspreload.org](https://hstspreload.org/).
- [ ] Verify Google Search Console and Bing Webmaster Tools; submit `/sitemap-index.xml`.
- [ ] Enable the Renovate GitHub app for dependency updates.
