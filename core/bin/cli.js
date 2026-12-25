#!/usr/bin/env node

import { runCLI } from 'nuxt-ignix/cli'

process.exitCode = await runCLI(process.argv.slice(2))
