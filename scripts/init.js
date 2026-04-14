#!/usr/bin/env node
// Initialize a fresh plugin from this template.
// Walks the repo and replaces {{PLACEHOLDER}} tokens with user-supplied values.
// Run once after cloning: node scripts/init.js

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['.git', 'node_modules']);
const SKIP_FILES = new Set(['.DS_Store']);
const SELF = path.resolve(__filename);

const PLACEHOLDERS = [
  { key: 'PLUGIN_NAME',      prompt: 'Plugin name (kebab-case)',           example: 'acme-skills' },
  { key: 'MARKETPLACE_NAME', prompt: 'Marketplace name (kebab-case)',      example: 'acme-marketplace' },
  { key: 'DESCRIPTION',      prompt: 'One-line description',               example: 'Internal Claude Code skills for Acme Corp' },
  { key: 'AUTHOR_NAME',      prompt: 'Author name',                        example: 'Acme Corp' },
  { key: 'AUTHOR_EMAIL',     prompt: 'Author email',                       example: 'team@acme.com' },
  { key: 'GITHUB_OWNER',     prompt: 'GitHub owner (org or user)',         example: 'acme-corp' },
  { key: 'GITHUB_REPO',      prompt: 'GitHub repo name',                   example: 'claude-skills' },
];

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name), out);
    } else {
      if (SKIP_FILES.has(entry.name)) continue;
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function ask(rl, q, example) {
  return new Promise((resolve) => {
    rl.question(`${q} [${example}]: `, (a) => resolve(a.trim() || example));
  });
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log('Initializing plugin from template.\n');
  const values = {};
  for (const p of PLACEHOLDERS) {
    values[p.key] = await ask(rl, p.prompt, p.example);
  }
  rl.close();

  const files = walk(ROOT).filter((f) => path.resolve(f) !== SELF);
  let count = 0;
  for (const f of files) {
    let content;
    try {
      content = fs.readFileSync(f, 'utf8');
    } catch {
      continue;
    }
    let next = content;
    for (const [k, v] of Object.entries(values)) {
      next = next.split(`{{${k}}}`).join(v);
    }
    if (next !== content) {
      fs.writeFileSync(f, next);
      count++;
    }
  }

  const templateMarker = path.join(ROOT, '.template');
  if (fs.existsSync(templateMarker)) {
    fs.unlinkSync(templateMarker);
    console.log(`\u2713 Removed .template sentinel (now in strict validation mode).`);
  }

  console.log(`\n\u2713 Updated ${count} file(s).`);
  console.log('\nNext steps:');
  console.log('  1. Review the changes:  git diff');
  console.log('  2. Delete this script:  rm scripts/init.js');
  console.log('  3. Validate:            node scripts/validate.js');
  console.log('  4. Commit and push to your private GitHub repo.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
