#!/usr/bin/env node

import { runCLI } from './runner.js'

process.exitCode = await runCLI(process.argv.slice(2))
