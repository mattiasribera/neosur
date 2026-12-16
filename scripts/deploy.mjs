// Cross-platform deploy (Windows, macOS, Linux): builds the app pointing at the
// production API and uploads only dist/ to the Vercel project "neosur".
// Requires the Vercel CLI: `npm i -g vercel` and `vercel login` once.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const run = (cmd, env = {}) => {
  console.log(`\n> ${cmd}`)
  const result = spawnSync(cmd, { stdio: 'inherit', shell: true, env: { ...process.env, ...env } })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run('npx vite build', { VITE_API_URL: 'https://neosur-api.onrender.com' })
// A fresh clone has no link yet: connect dist/ to the existing project once
if (!existsSync('dist/.vercel/project.json')) run('vercel link --yes --project neosur --cwd dist')
run('vercel deploy --prod --yes --cwd dist')
