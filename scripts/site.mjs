import { createServer } from 'node:http'
import { copyFileSync, readFile, watch, readdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

function build() {
  const { status } = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc'], { stdio: 'inherit' })
  if (status !== 0) return false
  for (const file of readdirSync('src').filter(name => /\.(html|css|gif|webp|jpg|png|svg)$/.test(name))) {
    copyFileSync('src/' + file, 'dist/' + file)
  }
  return true
}

if (!build()) process.exit(1)
if (!process.argv.includes('--build')) {
  let timer
  watch('src', () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try { build() } catch (error) { console.error(error.message) }
    }, 120)
  })
  const option = (name, fallback) => {
    const index = process.argv.indexOf('--' + name)
    return index < 0 ? fallback : process.argv[index + 1]
  }
  const host = option('host', '127.0.0.1')
  const port = Number(option('port', process.env.PORT || 5173))
  const types = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml', gif: 'image/gif', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' }
  createServer((req, res) => {
    const path = req.url.split('?')[0]
    const file = path === '/' ? 'index.html' : path.slice(1)
    if (!/^[\w-]+\.(js|css|html|svg|gif|webp|jpg|png)$/.test(file)) return res.writeHead(404).end()
    readFile('dist/' + file, (error, data) => {
      if (error) return res.writeHead(404).end()
      res.writeHead(200, { 'Content-Type': types[file.split('.')[1]], 'Cache-Control': 'no-cache' })
      res.end(data)
    })
  }).listen(port, host, () => console.log(`Portfolio at http://${host}:${port}`))
}
