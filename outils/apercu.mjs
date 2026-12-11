// Aperçu local : node outils/apercu.mjs   (http://127.0.0.1:8095, jamais ouvert vers l'extérieur)
// Pourquoi : voir le site avec les mêmes en-têtes que nginx (lus dans deploy/securite.conf, une seule
// source) et les mêmes adresses propres (/mentions-legales sert mentions-legales.html), sans lancer Docker.
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { join, extname, resolve, dirname, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const site = join(racine, 'site')
const PORT = 8095
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml','.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' }

// raccourci : HSTS et upgrade-insecure-requests sont ignorés en http local, nginx les sert en vrai.
const entetes = [...readFileSync(join(racine, 'deploy', 'securite.conf'), 'utf8').matchAll(/^add_header (\S+) "([^"]*)" always;/gm)]
  .map(([, nom, valeur]) => [nom, valeur])

function trouver(adresse) {
  const chemin = join(site, decodeURIComponent(adresse))
  if (!chemin.startsWith(site + sep) && chemin !== site) return null // pas de sortie du dossier site/
  for (const essai of [chemin, chemin + '.html', join(chemin, 'index.html')]) {
    if (existsSync(essai) && statSync(essai).isFile()) return essai
  }
  return null
}

createServer((req, res) => {
  for (const [nom, valeur] of entetes) res.setHeader(nom, valeur)
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return }
  const adresse = new URL(req.url, 'http://local').pathname
  const fichier = adresse.split('/').some((p) => p.startsWith('.')) ? null : trouver(adresse)
  const servi = fichier ?? join(site, '404.html')
  res.writeHead(fichier ? 200 : 404, { 'Content-Type': TYPES[extname(servi)] ?? 'application/octet-stream' })
  res.end(req.method === 'HEAD' ? undefined : readFileSync(servi))
}).listen(PORT, '127.0.0.1', () => console.log(`Aperçu : http://127.0.0.1:${PORT}`))
