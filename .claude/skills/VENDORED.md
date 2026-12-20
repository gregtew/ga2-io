# Vendored skills

Skills from other repositories are copied here verbatim at a reviewed commit,
so an upstream change can't reach this repository without a diff in a PR.
`write-entry`, `ga2-log` and `site-quality` are local and are not listed here.

| Skill | Source | Commit | License |
| --- | --- | --- | --- |
| `unslop` | [cursor/plugins](https://github.com/cursor/plugins/tree/7ec19946f5c1ff5b82155f0b52f60f3c57781abe/pstack/skills/unslop) `pstack/skills/unslop/SKILL.md` | `7ec19946f5c1ff5b82155f0b52f60f3c57781abe` (2026-12-14) | MIT, below |
| `technical-writing` | [cursor/plugins](https://github.com/cursor/plugins/tree/7ec19946f5c1ff5b82155f0b52f60f3c57781abe/pstack/skills/technical-writing) `pstack/skills/technical-writing/SKILL.md` | `7ec19946f5c1ff5b82155f0b52f60f3c57781abe` (2026-12-14) | MIT, below |

## Review, 2026-12-14

Both skills were read in full before they were copied.

- Each is a single `SKILL.md` of plain instructions. There are no scripts,
  no `` !`command` `` lines that run in the shell when the skill loads, no
  URLs, no `allowed-tools`, and no hooks.
- Both set `disable-model-invocation: true`, so they run only when someone
  types `/unslop` or `/technical-writing`. The `write-entry` skill reads the
  unslop rules as a file.
- `technical-writing` tells the agent to apply `unslop`, so the two are
  vendored together.
- Known conflicts with this repository, where `AGENTS.md` wins: code
  indentation (tabs there, two spaces here), and second person ("you") in
  places where ga2.io build logs use first person.

Not vendored after review: Trail of Bits `differential-review`. It is clean,
but its patterns are mostly for smart contracts, and it writes a report file
into the working directory. Claude Code's built-in `/security-review` covers
this repository's diffs.

## Check and update

Check that the copies are unchanged:

```sh
cd .claude/skills && sha256sum -c SHA256SUMS
```

To update, read the upstream diff between the pinned commit and the new one,
copy the files verbatim, then update the commit in the table above and
regenerate `SHA256SUMS`:

```sh
cd .claude/skills && sha256sum unslop/SKILL.md technical-writing/SKILL.md > SHA256SUMS
```

## License for the pstack skills

```
MIT License

Copyright (c) 2026 Lauren Tan

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
