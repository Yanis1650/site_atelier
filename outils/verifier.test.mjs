// Essais du vérificateur : node --test outils/
// Pourquoi : un contrôle qui ne voit rien ressemble à un site sans défaut ; ces essais prouvent
// qu'il attrape bien ce qu'il prétend attraper.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { verifier } from './verifier.mjs'

const page = (corps, nav = '<a href="/">Accueil</a>') => `<!doctype html>
<html lang="fr">
<head><title>Essai</title>
<meta name="description" content="Une description assez longue pour passer le seuil des cinquante caractères.">
</head><body>
<header class="entete">${nav}</header>
<main id="contenu"><h1>Essai</h1>${corps}</main>
<footer class="pied">pied</footer>
</body></html>
`

function projet(pages) {
  const racine = mkdtempSync(join(tmpdir(), 'atelier-'))
  mkdirSync(join(racine, 'site'))
  for (const [nom, html] of Object.entries(pages)) writeFileSync(join(racine, 'site', nom), html)
  return racine
}

test('un site propre ne remonte rien', () => {
  const racine = projet({
    'index.html': page('<p id="a">x</p><a href="/contact#b">c</a><script defer src="/a.js"></script>'),
    'contact.html': page('<p id="b">y</p>').replaceAll('\n', '\r\n'), // fins de ligne Windows : même en-tête
    'a.js': '',
  })
  assert.deepEqual(verifier(racine), [])
  rmSync(racine, { recursive: true })
})

test('liens morts, ancres, styles en ligne, images et en-têtes divergents sont signalés', () => {
  const racine = projet({
    'index.html': page('<a href="/nulle-part">x</a><a href="#absente">y</a><img src="/index.html"><p style="color:red">z</p><script>alert(1)</script>'),
    'contact.html': page('<p>ok</p><script src="//ailleurs.example/x.js"></script>', '<a href="/">Autre</a>'),
  })
  const erreurs = verifier(racine).join('\n')
  for (const attendu of ['lien mort : /nulle-part', 'ancre introuvable : #absente', 'image sans alt', 'image sans width/height', 'attribut style', 'en-tête différent', 'script en ligne ou venu d\'ailleurs : la CSP n\'autorise que les fichiers du site (<script>', 'script en ligne ou venu d\'ailleurs : la CSP n\'autorise que les fichiers du site (<script src="//ailleurs']) {
    assert.ok(erreurs.includes(attendu), `manque : ${attendu}\n${erreurs}`)
  }
  rmSync(racine, { recursive: true })
})

test('un fichier de plus de 200 lignes est refusé (K1)', () => {
  const racine = projet({ 'index.html': page('<p>x</p>' + '\n'.repeat(200)) })
  assert.match(verifier(racine).join('\n'), /lignes, 200 au plus/)
  rmSync(racine, { recursive: true })
})
