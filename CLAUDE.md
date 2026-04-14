# Conventions for editing this plugin

This is a Claude Code plugin distributed as a private GitHub marketplace. When editing it, follow these conventions.

## Adding or editing a skill

- Location: `skills/<kebab-name>/SKILL.md`.
- Required frontmatter: `name` and `description`.
- The `description` field is how Claude decides when to invoke the skill. Front-load it with the trigger conditions. Pattern: **"Use when [situation]. Does [what]."**
- Keep `SKILL.md` under ~200 lines. Move supporting material into `skills/<name>/references/*.md` and link from the body.
- After any edit, run `node scripts/validate.js`.

## Adding hook patterns

- Ship new hook examples in `hooks/EXAMPLES.md`, not `hooks/hooks.json`. The shipped `hooks.json` stays empty (`{"hooks": {}}`) so clients opt in per use case.
- Hooks are deterministic and run on every matching tool call, so treat them as rules (never-break), not preferences. Preferences belong in `CLAUDE.md`.
- `node scripts/validate.js` parses `hooks/hooks.json` and fails on malformed JSON.

## Releasing

- Bump `version` in `.claude-plugin/plugin.json` (semver).
- Add a `CHANGELOG.md` entry.
- Commit and push to `main`. No tag required; Claude Code's marketplace refresh handles the rest.

## What NOT to add

- Secrets or API keys in skill files. Reference environment variables (`${VAR}`) instead — the plugin cache is plaintext on disk.
- Backwards-compatibility shims. Bump the major version and break cleanly.
- Build steps. Skills are plain markdown and the plugin should remain a zero-build repo so users can audit it directly on GitHub.
- Empty placeholder directories. Add `commands/`, `agents/`, `hooks/`, `.mcp.json` only when you actually have something to put in them.
