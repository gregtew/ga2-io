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
npm run build            # type-check and build to dist/
npm test                 # after a build: SEO/link check, then axe-core + CSP checks
npm run test:lighthouse  # after a build: Lighthouse scores and performance budget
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

A note can name its project with `project: <file name>`. The project page then
lists it, and the note links back.

### Logging work from other repositories

The `ga2-log` skill (`.claude/skills/ga2-log/`) writes entries as I work in
other repositories. Each one keeps its own entries in a `ga2/` folder that
mirrors this repository's layout, and they arrive here as one rolling PR per
repository, from the branch `ga2-sync/<label>`. Claude opens that PR directly
when the session can write here (GitHub MCP, `gh`, or a local clone).
Otherwise the repository's `ga2-sync` workflow opens it when `ga2/` changes on
its `main`, by calling the reusable `.github/workflows/ga2-sync.yml` here.

One-time setup:

1. Create a fine-grained token at GitHub, Settings, Developer settings,
   Fine-grained tokens. Resource owner `gregtew`, repository access "Only
   select repositories" with just `ga2-io`, and repository permissions
   Contents and Pull requests set to "Read and write". Pick an expiry and put
   a reminder in the calendar to renew it.
2. In each repository that should log here, add it as the Actions secret
   `GA2_SYNC_TOKEN` (`gh secret set GA2_SYNC_TOKEN -R gregtew/<repo>`).
3. Install the skill: save `ga2-log` to your Claude account, or copy
   `.claude/skills/ga2-log/SKILL.md` into the repository. Then ask Claude to
   "set up ga2-log" there. It adds `ga2/ga2.json`, the workflow, a section in
   `CLAUDE.md`, and the first entries.

The workflow only adds or changes files under `src/content/notes`, `projects`
and `security`, refuses links and other file types, and never deletes. A token
pushes as you, so CI runs on these PRs like any other. Auto-merge is off; it
can be turned on with `auto-merge: true` in the caller, but only once `release`
requires CI to pass, or GitHub merges straight away.

## Releases

Work reaches production in bundles. Two branches are permanent:

| Branch | What it holds | Deploys |
| --- | --- | --- |
| `release` (default) | Finished work waiting for the next release | No |
| `main` | What is live on ga2.io | Yes, once CI passes |

1. **Build.** Branch from `release` and open a PR back to `release`. Renovate
   and `ga2-sync` PRs go there too. Merging one deploys nothing.
2. **Release.** Open a PR from `release` into `main`
   ([compare them](https://github.com/gregtew/ga2-io/compare/main...release)).
   Its commits are the contents of the bundle. To look at it first, in PowerShell:

   ```powershell
   git fetch origin; git switch release; git pull
   npm ci; npm run build
   php -S localhost:8000 -t dist
   ```

3. **Ship.** Merge that PR with **Create a merge commit**. CI runs on `main`,
   then the bundle deploys. Don't squash or rebase it: `main` would get new
   commits that `release` doesn't have, and the next release PR would list the
   old work again and could conflict. Don't delete `release` either.

**Urgent fix:** branch `hotfix/<name>` from `main` and open a PR to `main`. It
ships alone, without the work waiting on `release`. Then open a PR from `main`
into `release` and merge it with a merge commit, so the next release keeps the fix.

**Undo a release:** use the Revert button on the merged release PR and merge the
PR it opens to `main`. Then merge `main` into `release`, as for a hotfix. To ship
the work again later, revert the revert on `release` first, because git treats
the original commits as already merged.

CI fails a PR to `main` from any branch but `release`, `hotfix/*` and GitHub's
`revert-<number>-*` (the first step of
`build-and-check`). If a PR has the wrong base, change it to `release`, then
close and reopen the PR so the checks run again.

## Deploy

Hosting is DreamHost shared hosting (already in the bundle). `public/.htaccess` carries
the security headers, HTTPS and www redirects, and caching rules.

`.github/workflows/deploy.yml` rsyncs `dist/` over SSH after CI passes on a push to `main`,
which is how a release ships (or when run by hand from the Actions tab), once set up:

1. In DreamHost, create an SSH user that owns only the ga2.io web directory.
2. Generate a key just for this: `ssh-keygen -t ed25519 -f ga2-deploy -C ga2-deploy`,
   and add `ga2-deploy.pub` to that user's `~/.ssh/authorized_keys`.
3. In GitHub, Settings → Secrets and variables → Actions, add the secrets `DEPLOY_HOST`,
   `DEPLOY_USER`, `DEPLOY_PATH`, `DEPLOY_SSH_KEY` and `DEPLOY_KNOWN_HOSTS`
   (`ssh-keyscan <host>`), then the variable `DEPLOY_ENABLED` = `true`.

Moving to AWS later only changes this workflow and the headers (a CloudFront response
headers policy); content and URLs stay the same.

## Quality checks

CI runs these on every PR and push to `release` or `main`, after the build. All of them read
the built `dist/`, so run `npm run build` first.

| Check | Command | What it catches |
| --- | --- | --- |
| SEO and links | `npm run test:seo` | Missing or duplicate titles and descriptions, descriptions outside 50 to 160 characters, a bad canonical, missing Open Graph tags, broken JSON-LD, images without width and height, sitemap entries that are noindex or not canonical, broken internal links and `#fragments`, links that miss the trailing slash |
| Accessibility | `npm run test:a11y` | axe-core WCAG 2.2 A/AA and best-practice rules on every page in light and dark themes, one `h1` per page, any executable `<script>`, CSP violations, console errors, and hostile search queries |
| Lighthouse | `npm run test:lighthouse` | Performance 95 or more and 100 in accessibility, best practices and SEO on seven key pages (mobile, three runs each), plus budgets: LCP under 2 s, CLS under 0.1, TBT under 200 ms, under 500 KB per page and no third-party requests |

`test:a11y` and `test:lighthouse` need Chromium. In PowerShell, point them at
an installed Chrome:

```powershell
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"  # test:a11y
$env:CHROME_PATH = $env:CHROMIUM_PATH  # test:lighthouse
npm run build; npm test; npm run test:lighthouse
```

AI agents get the same rules before CI does: `AGENTS.md` lists them, and the
`site-quality` skill (`.claude/skills/site-quality/`) is the checklist an agent
follows when it changes a page, a layout or content.

## Security checks

Every PR and push to `release` or `main` runs these, besides the build, accessibility and
CSP checks in `ci.yml`:

| Check | Workflow | What it catches |
| --- | --- | --- |
| `npm audit` | `ci.yml` | A high-severity advisory in an installed package |
| Dependency review | `security.yml` (PRs only) | A PR that adds a package with a known high or critical vulnerability |
| zizmor | `security.yml` | Insecure workflows: template injection, leaked credentials, unpinned actions, broad permissions |
| CodeQL | `codeql.yml` (also weekly) | Security bugs in the TypeScript, scripts and workflows (CodeQL can't read PHP) |
| OpenSSF Scorecard | `scorecard.yml` (`release` and weekly) | Weak supply-chain practices; the score is public on scorecard.dev |

Findings from CodeQL and Scorecard appear in the repository's Security tab,
under Code scanning. To run zizmor locally in PowerShell:

```powershell
winget install astral-sh.uv
uvx zizmor .github/workflows
```

Reports of a vulnerability go through `SECURITY.md`.

## Launch checklist (outside this repo)

Everything here happens in an account or a DNS panel, not in code. It's in
order, most urgent first. Ticked items were confirmed live on 2026-12-19.

### 1. Fix first

- [x] **Turn on GitHub private vulnerability reporting** (repository Settings,
      Security, "Private vulnerability reporting"). The disclosure policy and
      `security.txt` both send reporters to it.
- [ ] Passkeys or hardware security keys on GitHub, DreamHost, and the email
      account that can reset them. Store the recovery codes offline.
- [ ] SPF, DKIM and DMARC for magicbeardcreative.com, which uses Google
      Workspace mail. Add
      `TXT "v=spf1 include:_spf.google.com ~all"`, turn on DKIM in the Workspace
      admin console (Apps, Google Workspace, Gmail, Authenticate email) and
      publish its record, then `_dmarc TXT "v=DMARC1; p=none; rua=mailto:<you>"`.
      Move `p=` to `quarantine`, then `reject`, once the reports show only
      Google sending for the domain.

### 2. Domains and registrar

ga2.io is registered through DreamHost (registrar of record eNom) and
expires 2027-03-06.

- [x] Transfer lock on ga2.io (`clientTransferProhibited` is set).
- [x] Registrant details redacted in public RDAP/WHOIS.
- [ ] Auto-renew on for all three domains, with a card on file that won't
      expire first. Renew ga2.io for several years now.
- [ ] Transfer lock and WHOIS privacy on gregtew.com and magicbeardcreative.com.

### 3. DNS (DreamHost nameservers, all three domains)

- [ ] CAA on each domain: `0 issue "letsencrypt.org"` and `0 issuewild ";"`, so
      only Let's Encrypt (DreamHost's free certificates) can issue for them.
      Add other CAs only if a service needs one.
- [ ] ga2.io mail records: `security@ga2.io` is a forward-only address
      (section 4), so ga2.io keeps the MX, SPF and DKIM records DreamHost adds
      for it (MX and DKIM are live). Add the same SPF as gregtew.com, plus
      `_dmarc TXT "v=DMARC1; p=none; rua=mailto:dmarc@gregtew.com"`, tightened
      on the same schedule. Because the reports go to another domain,
      gregtew.com also needs `ga2.io._report._dmarc TXT "v=DMARC1"` to accept them.
- [x] gregtew.com mail records: DreamHost added MX, SPF
      (`v=spf1 mx include:netblocks.dreamhost.com include:relay.mailchannels.net -all`)
      and DKIM (selector `dreamhost`) when the mailbox was created.
- [ ] gregtew.com DMARC: start at
      `_dmarc TXT "v=DMARC1; p=none; rua=mailto:dmarc@gregtew.com"`, move to
      `p=quarantine` after two weeks of clean reports, then `p=reject`.
      `dmarc@gregtew.com` is a forward-only address into the mailbox, so the
      address in public DNS can be swapped without touching the real one.
- [ ] Once gregtew.com's DMARC reaches `reject`, add MTA-STS (a
      `_mta-sts` TXT record plus a policy file at
      `https://mta-sts.gregtew.com/.well-known/mta-sts.txt`, mode `testing`
      first) and TLS reporting (`_smtp._tls TXT "v=TLSRPTv1; rua=mailto:dmarc@gregtew.com"`),
      so other servers refuse to deliver my mail over unencrypted connections.
- [ ] The baseline for every domain I own, now or later, including parked
      ones: transfer lock, auto-renew, CAA, and either full mail records or the
      three no-mail records. Add `sp=reject` to DMARC on the no-mail domains so
      subdomains are covered too.
- [ ] DNSSEC: DreamHost's nameservers don't support it. Getting it means moving
      DNS to a host that signs zones and asking DreamHost support to add the DS
      record. Worth doing later, together with any other DNS move.

### 4. Encrypted email

People encrypt mail to me with my OpenPGP public key; only my private key,
which never leaves my PC, can read it. The key is for `security@ga2.io`, a
forward into my real mailbox, so the address matches the site and the key
doesn't publish my real address. (A key lists its addresses for anyone to read.) ga2.io publishes the key as soon as
`src/pgp/public-key.asc` exists: `/pgp.asc`, `Contact:` and `Encryption:`
lines in `security.txt`, and a section with the fingerprint on `/security/`.
It also serves a Web Key Directory entry for any ga2.io address on the key.
The build refuses a private key.

- [x] Make the mailbox `mail@gregtew.com` (DreamHost panel, Mail; this plan
      includes hosted mail). It's my one real address, encrypted or not, and
      Thunderbird reads it over IMAP and decrypts locally.
- [x] Make `security@ga2.io` a forward-only address into it. Mail stays
      encrypted through the forward and Thunderbird decrypts it like any other.
- [ ] Make `inbox@gregtew.com` a forward-only address into it, for companies
      and websites, with a Thunderbird filter that moves it to its own folder.
      If it gets flooded, delete it and make another.
- [x] Install GnuPG and make the key, in PowerShell:

      ```powershell
      winget install GnuPG.Gpg4win
      gpg --quick-gen-key "Greg Tew <security@ga2.io>" default default 2y
      gpg --list-keys security@ga2.io   # the 40-character line is the fingerprint
      ```

- [ ] Back up the private key and the revocation certificate GnuPG made (in
      `%APPDATA%\gnupg\openpgp-revocs.d`) to offline storage:
      `gpg --armor --export-secret-keys --output E:\ga2-private.asc <fingerprint>`.
- [x] Export the public key into the site and open a PR. Use `--output`, not
      `>`: Windows PowerShell 5 redirects as UTF-16, which isn't valid armor.

      ```powershell
      mkdir src\pgp
      gpg --armor --export --output src\pgp\public-key.asc <fingerprint>
      ```

- [x] Add a line about encrypted email to `src/content/security/disclosure.md`.
- [ ] After deploy, check that mail clients can find the key from the address
      alone (WKD, served by this site for `security@ga2.io`):
      `gpg --auto-key-locate clear,wkd,nodefault --locate-keys security@ga2.io`.
- [ ] Read encrypted mail in Thunderbird: add `security@ga2.io` as an
      identity on the `mail@gregtew.com` account, then in End-to-end
      encryption import the secret key for it. Webmail can't decrypt it.
- [ ] Add the public key to GitHub (Settings, SSH and GPG keys) so it's tied
      to the account people already know. Signing commits with it is optional.
- [ ] Calendar reminder to extend the key before it expires in two years
      (`gpg --quick-set-expire <fingerprint> 2y`), then re-export.

### 5. GitHub (merging to `main` deploys to production)

The workflows in `.github/workflows` do the checking (see "Security checks"
above). These settings make the checks count.

- [ ] Make `release` the default branch (Settings, General, Default branch), so
      new PRs, Renovate and Scorecard use it.
- [ ] A branch ruleset on `main` and `release` (Settings, Rules, Rulesets, New branch
      ruleset; target the default branch and `main`). Turn on "Restrict deletions",
      "Block force pushes", "Require a pull request before merging" with 0
      required approvals (a solo owner can't approve their own PRs), and
      "Require status checks to pass" with `build-and-check`, `zizmor`,
      `dependency-review`, `Analyze (actions)` and
      `Analyze (javascript-typescript)`. Add "Require code scanning results"
      for CodeQL too. Leave the bypass list empty.
- [ ] Limit the `production` environment to `main` (Settings, Environments,
      production, Deployment branches and tags, "Selected branches and tags",
      add `main`). Without it, a manual Deploy run can ship any branch.
- [ ] Turn on the dependency graph, Dependabot alerts, secret scanning and
      push protection (Settings, Advanced Security). All free on a public
      repository. The `dependency-review` check fails until the dependency
      graph is on. Leave
      CodeQL's "default setup" off: `codeql.yml` is the advanced setup, and
      the two can't run together.
- [ ] Actions settings (Settings, Actions, General): "Require actions to be
      pinned to a full-length commit SHA", and under Workflow permissions,
      "Read repository contents and packages permissions" with "Allow GitHub
      Actions to create and approve pull requests" off.
- [ ] Install the [Renovate GitHub app](https://github.com/apps/renovate) on
      this repository only. `renovate.json` is ready, but no Renovate PR has
      ever opened, so nothing is updating the dependencies or the pinned
      action SHAs yet.

### 6. After launch

- [ ] Check [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory)
      for A+, then submit to [hstspreload.org](https://hstspreload.org/).
- [ ] Verify Google Search Console and Bing Webmaster Tools; submit `/sitemap-index.xml`.
- [ ] Watch for certificates issued for my domains with a free Certificate
      Transparency alert (Cert Spotter or similar).
- [ ] Google Alerts on my name and the three domains, to catch impersonation.
