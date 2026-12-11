// Menu de l'accueil : souligne la rubrique de la section qu'on est en train de lire.
// Sans lui, sur une page unique, le menu ne dit jamais où l'on est. Sans JavaScript, rien ne change.
// La section lue est celle qui traverse une bande fine, à 40 % de la hauteur de l'écran ; sur
// l'affiche ou sur « 01 L'atelier » (sans entrée dans le menu), aucune rubrique n'est soulignée.
const liens = new Map([...document.querySelectorAll('.navigation a')].map((a) => [a.hash.slice(1), a]))
const sections = [...document.querySelectorAll('main section[id]')]
const dansLaBande = new Set()

const observateur = new IntersectionObserver((entrees) => {
  for (const e of entrees) e.isIntersecting ? dansLaBande.add(e.target.id) : dansLaBande.delete(e.target.id)
  // La dernière section de la page présente dans la bande (une seule, sauf à la jointure de deux)
  const lue = sections.map((s) => s.id).filter((id) => dansLaBande.has(id)).pop()
  for (const [id, lien] of liens) {
    if (id === lue) lien.setAttribute('aria-current', 'true')
    else lien.removeAttribute('aria-current')
  }
}, { rootMargin: '-40% 0px -55% 0px' })

for (const section of sections) observateur.observe(section)
