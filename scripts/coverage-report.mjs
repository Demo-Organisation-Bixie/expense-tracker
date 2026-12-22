#!/usr/bin/env node
/**
 * Aggregates the istanbul `coverage-summary.json` files produced by the
 * Angular (Karma) and React (Vitest) unit-test jobs into a single Markdown
 * percentage report, and writes it to the GitHub Actions step summary when
 * available.
 *
 * Usage: node scripts/coverage-report.mjs
 */
import { readFileSync, writeFileSync, existsSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();

const SUITES = [
  { name: 'Angular (Karma)', file: 'coverage/expense-tracker/coverage-summary.json' },
  { name: 'React shell (Vitest)', file: 'modern-shell/coverage/coverage-summary.json' },
];

const METRICS = ['statements', 'branches', 'functions', 'lines'];

function pct(obj, metric) {
  const value = obj?.[metric]?.pct;
  return typeof value === 'number' ? value : 0;
}

function bar(value) {
  const filled = Math.round((value / 100) * 20);
  return `\`${'█'.repeat(filled)}${'░'.repeat(20 - filled)}\` ${value.toFixed(2)}%`;
}

const rows = [];
const totals = { statements: [], branches: [], functions: [], lines: [] };
let missing = false;

for (const suite of SUITES) {
  const path = resolve(ROOT, suite.file);
  if (!existsSync(path)) {
    missing = true;
    rows.push(`| ${suite.name} | — | — | — | — | _(no coverage output)_ |`);
    continue;
  }
  const summary = JSON.parse(readFileSync(path, 'utf8'));
  const total = summary.total ?? {};
  for (const metric of METRICS) {
    totals[metric].push(pct(total, metric));
  }
  rows.push(
    `| ${suite.name} | ${pct(total, 'statements').toFixed(2)}% | ${pct(total, 'branches').toFixed(2)}% | ${pct(total, 'functions').toFixed(2)}% | ${pct(total, 'lines').toFixed(2)}% | \`${total.statements?.covered ?? 0}/${total.statements?.total ?? 0}\` statements |`,
  );
}

const average = (values) =>
  values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;

const overall = {};
for (const metric of METRICS) {
  overall[metric] = average(totals[metric]);
}

const report = [
  '## 📊 Test Coverage Report',
  '',
  '| Suite | Statements | Branches | Functions | Lines | Covered |',
  '| ----- | ---------: | -------: | --------: | ----: | ------- |',
  ...rows,
  '',
  '### Combined coverage (mean of unit-test suites)',
  '',
  `- **Statements:** ${bar(overall.statements)}`,
  `- **Branches:**   ${bar(overall.branches)}`,
  `- **Functions:**  ${bar(overall.functions)}`,
  `- **Lines:**      ${bar(overall.lines)}`,
  '',
  missing
    ? '> ⚠️ One or more suites did not produce coverage output — see the run logs.'
    : '> ✅ All unit-test suites produced coverage output.',
  '',
].join('\n');

console.log(report);

// Always write the Markdown to a file so downstream steps (e.g. the PR comment)
// can read it without relying on the per-step step-summary file.
writeFileSync(resolve(ROOT, 'coverage-report.md'), report);

if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`);
}

// Machine-readable output for downstream steps.
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `statements=${overall.statements.toFixed(2)}\nbranches=${overall.branches.toFixed(2)}\nfunctions=${overall.functions.toFixed(2)}\nlines=${overall.lines.toFixed(2)}\n`,
  );
}
