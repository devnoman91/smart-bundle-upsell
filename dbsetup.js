#!/usr/bin/env node

import { spawn } from 'node:child_process'
import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

// Load .env.local for local development
const __dirname = dirname(fileURLToPath(import.meta.url))
config({ path: join(__dirname, '.env.local') })

const env = { ...process.env }

// Run database migrations only on Fly.io (when DATABASE_URL is PostgreSQL)
// Skip for local development
if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('neon.tech')) {
  await exec('npx prisma migrate deploy')
}

// Launch application
await exec(process.argv.slice(2).join(' '))

function exec(command) {
  const child = spawn(command, { shell: true, stdio: 'inherit', env })
  return new Promise((resolve, reject) => {
    child.on('exit', code => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`${command} failed rc=${code}`))
      }
    })
  })
}
