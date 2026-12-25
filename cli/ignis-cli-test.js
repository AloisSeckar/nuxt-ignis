#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = dirname(fileURLToPath(import.meta.url))

if (process.platform === 'win32') {
  execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'pnpm', 'test'], { cwd, stdio: 'inherit' })
} else {
  execFileSync('pnpm', ['test'], { cwd, stdio: 'inherit' })
}
