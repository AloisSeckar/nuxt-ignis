#!/usr/bin/env node
// Service script to publish sub-modules (cross-platform)
// Will prompt for npm login during run
//
// Usage:
//   node modules/ignis-modules-publish.js                  # publish all modules
//   node modules/ignis-modules-publish.js ui,db            # publish only matching modules
//   node modules/ignis-modules-publish.js --version 2.0.0  # publish all modules with exact version
//   node modules/ignis-modules-publish.js --dev            # publish current versions as "-dev.N" with "dev" tag
//   node modules/ignis-modules-publish.js --dev --version 2.0.0  # exact version as "-dev.N" with "dev" tag

import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const MODULES_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(MODULES_DIR, '..');

const ALL_MODULES = [
  '01-default',
  '02-ui',
  '03-db',
  '04-forms',
  '05-validation',
  '06-content',
  '07-utils',
];

// extract exact version (if provided)
let exactVersion;
const args = process.argv.slice(2);
const versionArgIndex = args.findIndex(arg => arg === '--version');
if (versionArgIndex !== -1) {
  exactVersion = args[versionArgIndex + 1];
  if (!exactVersion) {
    console.error('Missing version. Expected a value, e.g. --version 2.0.0');
    process.exit(1);
  }
  args.splice(versionArgIndex, 2);
}

// --dev publishes "-dev.N" versions under the "dev" npm tag
const devArgIndex = args.indexOf('--dev');
const isDev = devArgIndex !== -1;
if (isDev) {
  args.splice(devArgIndex, 1);
}

// Filter modules by comma-separated partial names (e.g. "ui,db")
// Unquoted commas in PowerShell produce a space-joined string, so split on both commas and whitespace.
const filters = args.join(' ').split(/[,\s]+/).filter(Boolean);
let modules;

if (filters.length) {
  modules = ALL_MODULES.filter(mod =>
    filters.some(filter => mod.includes(filter))
  );
  if (modules.length === 0) {
    console.error(`No modules matched filter: ${filters.join(', ')}`);
    process.exit(1);
  }
  console.log(`=== Nuxt Ignis Module Release (filtered: ${filters.join(', ')}) ===`);
} else {
  modules = [...ALL_MODULES];
  console.log('=== Nuxt Ignis Module Release (all modules) ===');
}

console.log('');

const startTime = performance.now();

function run(cmd, cwd) {
  execSync(cmd, { cwd, stdio: 'inherit' });
}

function readPkg(moduleDir) {
  return JSON.parse(readFileSync(join(moduleDir, 'package.json'), 'utf8'));
}

function bumpPatch(version) {
  const parts = version.split('.');
  parts[2] = String(Number(parts[2]) + 1);
  return parts.join('.');
}

const DEV_SUFFIX = /-dev\.(\d+)$/;

function stripDevSuffix(version) {
  return version.replace(DEV_SUFFIX, '');
}

// "2.0.0" -> "2.0.0-dev.1", "2.0.0-dev.3" -> "2.0.0-dev.4"
function nextDevVersion(version) {
  const match = version.match(DEV_SUFFIX);
  if (match) {
    return version.replace(DEV_SUFFIX, `-dev.${Number(match[1]) + 1}`);
  }
  return `${version}-dev.1`;
}

// Step 1: Set the requested version (or bump / add dev suffix), then publish each module
for (const mod of modules) {
  const moduleDir = join(MODULES_DIR, mod);
  const pkg = readPkg(moduleDir);
  // Release from a dev series keeps the base version (e.g. 2.0.0-dev.3 -> 2.0.0), no bump
  const newVersion = isDev
    ? nextDevVersion(exactVersion ?? pkg.version)
    : exactVersion ?? (DEV_SUFFIX.test(pkg.version)
      ? stripDevSuffix(pkg.version)
      : bumpPatch(pkg.version));

  console.log(`[${mod}] ${pkg.name}: ${pkg.version} -> ${newVersion}`);

  pkg.version = newVersion;
  writeFileSync(
    join(moduleDir, 'package.json'),
    JSON.stringify(pkg, null, 2) + '\n'
  );

  const tagArg = isDev ? ' --tag dev' : '';
  run(`pnpm publish --access public --no-git-checks${tagArg}`, moduleDir);
}

console.log('');
console.log('=== Updating pnpm-workspace.yaml catalog ===');
console.log('');

// Step 2: Update @nuxt-ignis/* versions in pnpm-workspace.yaml
const workspaceYamlPath = join(ROOT_DIR, 'pnpm-workspace.yaml');
let workspaceYaml = readFileSync(workspaceYamlPath, 'utf8');

for (const mod of modules) {
  const moduleDir = join(MODULES_DIR, mod);
  const pkg = readPkg(moduleDir);

  const pattern = new RegExp(
    `('${pkg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}':\\s*)\\S+`
  );
  workspaceYaml = workspaceYaml.replace(pattern, `$1${pkg.version}`);

  console.log(`  catalog: ${pkg.name} -> ${pkg.version}`);
}

writeFileSync(workspaceYamlPath, workspaceYaml);

console.log('');
console.log('=== Waiting 10s for npm registry to update ===');

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  await sleep(10000);
})();

// Returns false when the registry does not serve the new versions yet; other failures throw
function tryInstallCore() {
  try {
    const output = execSync('pnpm install', {
      cwd: join(ROOT_DIR, 'core'),
      stdio: 'pipe',
      encoding: 'utf8',
    });
    process.stdout.write(output);
    return true;
  } catch (error) {
    const output = `${error.message}${error.stdout ?? ''}${error.stderr ?? ''}`;
    if (output.includes('No matching version found for @nuxt-ignis')) {
      process.stderr.write('Requested @nuxt-ignis module(s) not available yet');
      return false;
    } else {
      process.stderr.write(output);
      throw error;
    }
  }
}

const MAX_RETRIES = 6;

(async () => {
  console.log('');
  console.log('=== Running pnpm install in /core ===');
  console.log('');

  for (let retry = 0; !tryInstallCore(); retry++) {
    if (retry === MAX_RETRIES) {
      console.error(`\n\npnpm install failed after ${MAX_RETRIES} retries:\n NPM registry still missing new @nuxt-ignis modules`);
      process.exit(1);
    }
    const next = retry + 1;
    console.log(` === Retry ${next}/${MAX_RETRIES} in ${next * 10}s ===`);
    await sleep(next * 10 * 1000);
  }

  const duration = ((performance.now() - startTime) / 1000).toFixed(1);

  console.log('');
  console.log(`=== Release complete in ${duration}s ===`);
})();
