// Bouton « Ne plus compter mes visites » de la page confidentialité.
// Umami ne mesure rien quand umami.disabled est posé dans le stockage de l'appareil : le choix
// reste ici, rien n'est envoyé. Sans JavaScript, le bloc reste caché et seul « Ne pas me pister » joue.
const bloc = document.querySelector('[data-refus]')
const bouton = bloc.querySelector('button')
const etat = bloc.querySelector('[data-refus-etat]')

const refuse = () => {
  try { return localStorage.getItem('umami.disabled') === '1' } catch { return null }
}

function afficher() {
  const r = refuse()
  // Stockage bloqué (navigation privée stricte) : le bouton ne retiendrait rien.
  if (r === null) { bloc.hidden = true; return }
  bloc.hidden = false
  bouton.textContent = r ? 'Compter de nouveau mes visites' : 'Ne plus compter mes visites'
  etat.textContent = r ? 'Vos visites ne sont plus comptées sur cet appareil.' : 'Vos visites sont comptées, sans cookie.'
}

bouton.addEventListener('click', () => {
  try {
    if (refuse()) localStorage.removeItem('umami.disabled')
    else localStorage.setItem('umami.disabled', '1')
  } catch {}
  afficher()
})
afficher()
