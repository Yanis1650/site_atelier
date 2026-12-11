// Contrôles du site avant de dire « terminé » : node outils/verifier.mjs
// Pourquoi : un site statique n'a pas de compilateur ; ce fichier tient ce rôle pour ce qui casse
// sans bruit (un lien mort, une image sans texte, un style en ligne que la CSP bloquera, un en-tête
// qui diverge d'une page à l'autre, un fichier qui dépasse 200 lignes).
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, relative, extname, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const LIGNES_MAX = 200
const TEXTES = new Set(['.html', '.css', '.js', '.mjs', '.conf', '.md', '.yaml', '.txt', ''])

function fichiers(dossier) {
  return readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.') || e.name === 'node_modules') return []
    const chemin = join(dossier, e.name)
    return e.isDirectory() ? fichiers(chemin) : [chemin]
  })
}

// Une adresse du site (/mentions-legales, /images/x.jpg, /) vers le fichier servi, comme try_files de nginx.
function fichierServi(site, adresse) {
  const chemin = decodeURI(adresse.split('#')[0])
  if (chemin === '/') return join(site, 'index.html')
  const brut = join(site, chemin)
  if (existsSync(brut) && statSync(brut).isFile()) return brut
  if (existsSync(brut + '.html')) return brut + '.html'
  return null
}

const entre = (html, debut, fin) => {
  const i = html.indexOf(debut)
  return i < 0 ? null : html.slice(i, html.indexOf(fin, i) + fin.length)
}

export function verifier(racine) {
  const erreurs = []
  const site = join(racine, 'site')
  const signaler = (fichier, message) => erreurs.push(`${relative(racine, fichier)} : ${message}`)

  // K1 et écriture : tous les fichiers texte du projet
  for (const f of fichiers(racine)) {
    if (!TEXTES.has(extname(f))) continue
    const texte = readFileSync(f, 'utf8')
    const n = texte.split('\n').length - (texte.endsWith('\n') ? 1 : 0)
    if (n > LIGNES_MAX) signaler(f, `${n} lignes, ${LIGNES_MAX} au plus (K1)`)
    if (f.startsWith(site) && texte.includes('\u2014')) signaler(f, 'tiret cadratin (K7)')
  }

  const pages = fichiers(site).filter((f) => f.endsWith('.html'))
  const ids = new Map(pages.map((p) => [p, new Set([...readFileSync(p, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]))
  const reference = readFileSync(join(site, 'index.html'), 'utf8')
  // Fins de ligne ignorées : avec core.autocrlf, git et les éditeurs écrivent tantôt \r\n, tantôt \n
  const commun = (html, debut, fin) => entre(html, debut, fin)?.replaceAll('\r\n', '\n').replaceAll(' aria-current="page"', '')

  for (const page of pages) {
    const html = readFileSync(page, 'utf8')
    // CSP : script-src 'self' et style-src 'self' : seulement des fichiers du site, rien en ligne
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    if (scripts.length !== (html.match(/<script\b/gi) || []).length) signaler(page, 'balise <script> mal fermée')
    for (const [balise, attributs, contenu] of scripts) {
      if (!/\ssrc="\/(?!\/)/.test(attributs) || contenu.trim()) signaler(page, `script en ligne ou venu d'ailleurs : la CSP n'autorise que les fichiers du site (${balise.slice(0, 60)})`)
    }
    if (/\sstyle="/i.test(html)) signaler(page, 'attribut style : la CSP bloque les styles en ligne')
    if (/\son[a-z]+="/i.test(html)) signaler(page, 'gestionnaire d\'événement en ligne')
    if (/<form/i.test(html)) signaler(page, 'formulaire : form-action \'none\', et aucune donnée collectée')
    // Base de chaque page
    if (!html.includes('<html lang="fr">')) signaler(page, 'langue fr absente')
    if (!/<title>[^<]+<\/title>/.test(html)) signaler(page, 'titre absent')
    if (!/<meta name="description" content="[^"]{50,}"/.test(html)) signaler(page, 'description absente ou trop courte')
    if ((html.match(/<h1[\s>]/g) || []).length !== 1) signaler(page, 'il faut un et un seul h1')
    if (!html.includes('<main id="contenu">')) signaler(page, 'main#contenu absent (lien d\'évitement)')
    for (const [debut, fin, nom] of [['<header class="entete">', '</header>', 'en-tête'], ['<footer class="pied">', '</footer>', 'pied de page']]) {
      if (commun(html, debut, fin) !== commun(reference, debut, fin)) signaler(page, `${nom} différent de celui de l'accueil`)
    }
    // Images : texte alternatif et dimensions (pas de saut de mise en page)
    for (const [img] of html.matchAll(/<img\s[^>]*>/g)) {
      if (!/\salt="/.test(img)) signaler(page, `image sans alt : ${img.slice(0, 60)}`)
      if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) signaler(page, `image sans width/height : ${img.slice(0, 60)}`)
    }
    // Liens et ressources internes, ancres comprises
    const adresses = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
    for (const [, srcset] of html.matchAll(/\ssrcset="([^"]+)"/g)) adresses.push(...srcset.split(',').map((s) => s.trim().split(' ')[0]))
    for (const a of adresses) {
      if (/^(https:|mailto:|tel:)/.test(a)) continue
      if (/^http:/.test(a)) { signaler(page, `lien non chiffré : ${a}`); continue }
      const [chemin, ancre] = a.split('#')
      const cible = chemin === '' ? page : a.startsWith('/') ? fichierServi(site, chemin) : null
      if (!cible) { signaler(page, `lien mort : ${a}`); continue }
      if (ancre && !ids.get(cible)?.has(ancre)) signaler(page, `ancre introuvable : ${a}`)
    }
  }

  // Polices et images appelées par les feuilles de style
  for (const css of fichiers(site).filter((f) => f.endsWith('.css'))) {
    for (const [, url] of readFileSync(css, 'utf8').matchAll(/url\(([^)]+)\)/g)) {
      if (!existsSync(resolve(dirname(css), url.replace(/['"]/g, '')))) signaler(css, `fichier introuvable : ${url}`)
    }
  }
  return erreurs
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const erreurs = verifier(racine)
  for (const e of erreurs) console.error(`  ${e}`)
  console.log(erreurs.length ? `${erreurs.length} problème(s).` : 'Site vérifié : aucun problème.')
  process.exitCode = erreurs.length ? 1 : 0
}
