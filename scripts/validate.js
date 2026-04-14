#!/usr/bin/env node
// Validates plugin structure: plugin.json, marketplace.json, skill frontmatter, hooks.json.
// Zero dependencies. Run: node scripts/validate.js

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const isTemplate = fs.existsSync(path.join(ROOT, '.template'));
let errors = 0;

function err(msg) {
  console.error(`\u2717 ${msg}`);
  errors++;
}

function ok(msg) {
  console.log(`\u2713 ${msg}`);
}

function info(msg) {
  console.log(`\u2139 ${msg}`);
}

// 1. plugin.json
const manifestPath = path.join(ROOT, '.claude-plugin', 'plugin.json');
if (!fs.existsSync(manifestPath)) {
  err('.claude-plugin/plugin.json missing');
} else {
  const raw = fs.readFileSync(manifestPath, 'utf8');
  const hasPlaceholders = /\{\{[A-Z_]+\}\}/.test(raw);
  if (hasPlaceholders && !isTemplate) {
    err('plugin.json still contains {{PLACEHOLDER}} values — run `node scripts/init.js`');
  }
  try {
    const m = JSON.parse(raw);
    for (const f of ['name', 'version', 'description']) {
      if (!m[f]) err(`plugin.json missing required field: ${f}`);
    }
    if (hasPlaceholders && isTemplate) info(`plugin.json in template mode (placeholders present)`);
    else if (m.name) ok(`plugin.json: ${m.name}@${m.version}`);
  } catch (e) {
    err(`plugin.json invalid JSON: ${e.message}`);
  }
}

// 2. marketplace.json (optional but checked if present)
const marketplacePath = path.join(ROOT, '.claude-plugin', 'marketplace.json');
if (fs.existsSync(marketplacePath)) {
  try {
    const mp = JSON.parse(fs.readFileSync(marketplacePath, 'utf8'));
    if (!mp.name) err('marketplace.json missing name');
    if (!Array.isArray(mp.plugins)) err('marketplace.json missing plugins[]');
    else if (mp.name) {
      const hasP = /\{\{/.test(mp.name);
      if (hasP && isTemplate) info(`marketplace.json in template mode`);
      else if (!hasP) ok(`marketplace.json: ${mp.name} (${mp.plugins.length} plugin)`);
    }
  } catch (e) {
    err(`marketplace.json invalid JSON: ${e.message}`);
  }
}

// 3. hooks/hooks.json (optional — ships empty, opt-in per hook)
const hooksPath = path.join(ROOT, 'hooks', 'hooks.json');
if (fs.existsSync(hooksPath)) {
  try {
    const h = JSON.parse(fs.readFileSync(hooksPath, 'utf8'));
    if (typeof h.hooks !== 'object' || h.hooks === null) {
      err('hooks/hooks.json missing top-level "hooks" object');
    } else {
      const n = Object.keys(h.hooks).length;
      ok(`hooks/hooks.json: ${n} event${n === 1 ? '' : 's'} configured`);
    }
  } catch (e) {
    err(`hooks/hooks.json invalid JSON: ${e.message}`);
  }
}

// 4. skills/*/SKILL.md frontmatter
const skillsDir = path.join(ROOT, 'skills');
if (fs.existsSync(skillsDir)) {
  for (const entry of fs.readdirSync(skillsDir)) {
    const skillPath = path.join(skillsDir, entry, 'SKILL.md');
    if (!fs.existsSync(skillPath)) {
      err(`skills/${entry}/SKILL.md missing`);
      continue;
    }
    const content = fs.readFileSync(skillPath, 'utf8');
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) {
      err(`skills/${entry}/SKILL.md missing frontmatter`);
      continue;
    }
    const fm = match[1];
    const hasName = /^name:\s*\S/m.test(fm);
    const hasDesc = /^description:\s*\S/m.test(fm);
    if (!hasName) err(`skills/${entry}/SKILL.md missing 'name' in frontmatter`);
    if (!hasDesc) err(`skills/${entry}/SKILL.md missing 'description' in frontmatter`);
    if (hasName && hasDesc) ok(`skill: ${entry}`);
  }
}

if (errors === 0) {
  console.log('\nAll checks passed.');
  process.exit(0);
} else {
  console.log(`\n${errors} error(s).`);
  process.exit(1);
}
