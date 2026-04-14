# Hook examples

`hooks/hooks.json` ships empty so clients opt in to the behaviors they want. To enable a hook, copy its entry from below into the `hooks` object in `hooks/hooks.json`, then run `node scripts/validate.js`.

Plugin hooks run whenever this plugin is enabled in Claude Code. They complement (don't replace) any hooks clients have in their own `.claude/settings.json`.

## SessionStart — reminder after compaction

Re-inject a load-bearing fact after Claude's context auto-compacts on a long session. Without this, Claude will drop the reminder on compaction and may drift from conventions.

```json
{
  "SessionStart": [
    {
      "matcher": "compact",
      "hooks": [
        { "type": "command", "command": "echo 'Reminder: this repo uses Bun, not npm. See CLAUDE.md.'" }
      ]
    }
  ]
}
```

Replace the reminder text with whatever convention is most important for the client.

## UserPromptSubmit — inject current git state

Prepend branch + `git status --short` to every prompt so Claude always knows what's staged and unstaged without asking. Near-zero cost; near-universal value on active repos.

```json
{
  "UserPromptSubmit": [
    {
      "hooks": [
        { "type": "command", "command": "printf 'Branch: %s\\nDirty:\\n%s\\n' \"$(git branch --show-current 2>/dev/null)\" \"$(git status --short 2>/dev/null)\"" }
      ]
    }
  ]
}
```

Skip on repos with huge untracked trees where `git status` is slow.

## PostToolUse — auto-format edited files

Run your language's formatter after every `Write`/`Edit`/`MultiEdit`. Swap `prettier --write` for `ruff format`, `gofmt -w`, `rustfmt`, etc.

```json
{
  "PostToolUse": [
    {
      "matcher": "Write|Edit|MultiEdit",
      "hooks": [
        { "type": "command", "command": "jq -r '.tool_input.file_path' | xargs -I{} prettier --write {} 2>/dev/null || true" }
      ]
    }
  ]
}
```

The trailing `|| true` prevents a missing-formatter error from blocking the edit. Tighten once the client has the formatter installed so broken tooling fails loudly.
