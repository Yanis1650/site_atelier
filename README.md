# L'Atelier du Cuir · site vitrine

Site de **L'Atelier du Cuir**, bourrellerie et sellerie route de l'Épine à Bourguenolles (Manche),
voisine de Maison Mae. Proposition de Drekky Studio, **pas encore validée par l'atelier** : textes à
relire avec lui, site hors des moteurs de recherche tant qu'il n'est pas en ligne pour de bon.

Commencé le 11/12/2026. Maison Mae a servi d'inspiration (mobile d'abord, formes en fond), pas de
modèle : l'identité vient du logo de l'atelier et de l'univers western country. Ce dépôt remplace
le premier essai en Vue.js (retiré le 11/12/2026, il reste dans l'historique git).

## Ce que contient le site

**Tout tient sur l'accueil**, comme le site de Colombier Optique (décidé le 11/12/2026) : le
premier écran donne déjà le nom, le métier, Appeler, Itinéraire, Écrire, les horaires et l'adresse.
Le menu mène aux sections ; chaque photo n'apparaît qu'une fois.

| Adresse | Section | Contenu |
|---|---|---|
| `/` | L'affiche | Le logo en affiche, une phrase sur le métier, Appeler, Itinéraire, Écrire, horaires, adresse |
| `/#atelier` | 01 L'atelier | Le manifeste et l'avis Google |
| `/#savoir-faire` | 02 Savoir-faire | Harnachement, maroquinerie, garnissage, réparation, chacun avec sa liste ; déroulé d'une commande |
| `/#realisations` | 03 Réalisations | Les 9 photos, numérotées comme un catalogue de sellerie, et une case « La vôtre ? » |
| `/#contact` | 04 Venir à l'atelier | Téléphone en grand, horaires jour par jour, adresse, itinéraire, e-mail, conseils avant de venir |
| `/mentions-legales`, `/confidentialite`, `/404` | Pages à part | Pages légales et page introuvable |

Les anciennes pages `/savoir-faire`, `/realisations` et `/contact` ont été retirées le 11/12/2026,
avant toute mise en ligne : pas de redirection. Elles restent dans l'historique git.

**Le minimum de données** : pas de formulaire, pas de cookie, aucun contenu tiers. L'audience est
mesurée avec l'Umami du studio (`analytics.drekky.fr`, sans cookie, comme Colombier Optique et
Maison Mae), refusable par « Ne pas me pister » ou par le bouton de `/confidentialite`. On joint
l'atelier par téléphone (barre fixe sur mobile), e-mail ou sur place.

## Architecture

```
site/            servi tel quel par nginx : 4 pages HTML, aucune étape de build
  umami.654f12c7.js  copie du traceur Umami du studio (la même que Maison Mae et l'agence)
  js/            refus-mesure.js : le bouton « Ne plus compter mes visites » de la confidentialité
                 menu.js : souligne dans le menu la section en cours de lecture (accueil)
  css/           base (socle, en-tête, boutons, pied) · composants (catalogue, tableau, comptoir)
                 accueil (affiche et sections) · pages (légales, 404) ; 200 lignes au plus par fichier
  images/        photos en 800 et 1600 px, logo, silhouette.png (détourée), formes/ (lasso, fer)
  polices/       Ultra, Rokkitt, IBM Plex Mono, IBM Plex Sans (woff2, servies par le site)
deploy/          Dockerfile (nginx sans root), nginx.conf, securite.conf (CSP et en-têtes)
compose.yaml     derrière Traefik, conteneur durci, journaux bornés
outils/          verifier.mjs (+ essais), apercu.mjs (aperçu local), silhouette.py
```

## Commandes

```bash
node outils/verifier.mjs              # à lancer avant de dire « terminé »
node --test outils/verifier.test.mjs  # essais du vérificateur
node outils/apercu.mjs                # aperçu sur http://127.0.0.1:8095, mêmes en-têtes que nginx
python -I outils/silhouette.py site/images/logo-750.png site/images/silhouette.png
```

Le vérificateur contrôle : 200 lignes au plus par fichier (K1), pas de tiret cadratin, aucun style
en ligne, des scripts seulement servis par le site (la CSP bloquerait le reste), une image = un `alt` et des dimensions, liens internes
et ancres qui existent, en-tête et pied identiques sur toutes les pages, un seul `h1` par page.

## Système de design

Cinq règles, écrites en tête de `site/css/base.css` :

1. **L'identité tient dans l'affiche de l'accueil** (décidé le 11/12/2026) : le cuivre du logo
   (dégradé uni `#C99B62` vers `#B47E4B`, un peu plus clair que le `#A67445` du logo, pour la
   lecture), le cavalier, le nom en Ultra et le trait de sol (la couture en pointillés essayée
   autour a été retirée le même jour). Partout ailleurs : papier `#F4F3F0`
   (jamais crème), bande pierre `#E8E6E1` (savoir-faire, encadrés, titres des pages légales, pied),
   noir `#16130F` pour les titres et les boutons, accents cognac `#8F4A22`.
2. **Coupé net** : aucun arrondi, comme un cuir tranché.
3. **Des espaces plutôt que des traits** pour séparer les blocs. Le trait de sol du logo ne reste
   que sous le titre de l'affiche.
4. **Le téléphone en grand**, et en barre noire fixe en bas de l'écran sur téléphone.
5. **Une grande forme pâle par section au plus**, comme les pétales de Maison Mae : le lasso
   (L'atelier), le fer à cheval (Savoir-faire), le cavalier (pages légales), en cuivre à 12 %,
   débordant du bord, **sur les fonds clairs seulement**. Le texte y reste au-dessus de 11,5:1,
   le cognac et le gris au-dessus de 4,8:1. Jamais de grain ni de forme sur le cuivre : le grain
   (retiré le 11/12/2026) gênait la lecture, parce qu'il était fin comme les traits des lettres et
   posé sur un fond moyen. Les métiers sont sur des cartes papier posées sur la bande pierre.

| Rôle | Police | Pourquoi |
|---|---|---|
| Nom de l'atelier, téléphone | Ultra (Astigmatic, Apache 2.0) | Clarendon gras des affiches western, réservé aux deux éléments qui portent l'identité |
| Titres | Rokkitt 500 (OFL) | Même famille d'égyptiennes, plus légère : le site respire |
| Étiquettes, numéros, horaires, boutons | IBM Plex Mono 400 et 500 (OFL) | Les dimensions frappées au poinçon dans le cuir (« 778X35 » sur les photos) |
| Texte courant | IBM Plex Sans 400 et 600 (OFL) | Lisible, sobre, de la même famille que la mono |

Contrastes vérifiés : noir sur la fin du dégradé 5,3:1, texte sur le
papier 14:1 et sur la pierre 12,6:1, cognac et gris des légendes sur le papier 6:1 et sur la pierre
5,3:1. L'Ultra est très large : le téléphone se dimensionne en `vw` et se vérifie à 375 px et à
1440 px.

## Sources (relevées le 11/12/2026)

| Information | Source |
|---|---|
| Raison sociale, SIREN 433 855 087, création le 04/01/2001, APE 15.12Z, pas de TVA | Annuaire des entreprises (data.gouv.fr), INSEE et INPI |
| Horaires | Page Facebook de l'atelier (reprise par Google) |
| Téléphone 06 83 27 41 93, note 4,8 sur 5 (4 avis), avis cité | Fiche Google de l'atelier |
| E-mail, « bourrelière », ceintures à boucle personnalisable | Compte Instagram @latelier_du_cuir |
| Activités (bourrellerie, matelas, sellerie, réparation) | Societe.com ; PagesJaunes (harnachement sur mesure) |
| Photos et logo | Fiche Google, photos publiées depuis le compte de Yanis il y a 10 mois |
| Polices | Paquets Fontsource : ultra 5.3.1, ibm-plex-mono 5.3.2, ibm-plex-sans 5.3.1 |

## À valider avec l'atelier

- **L'adresse** : 63 route de l'Épine (PagesJaunes, Mappy) ou 61 (fiche Google) ? Le registre dit
  seulement « L'Épine ». Le site affiche 63.
- **Les légendes** des photos « La paire », « Sur mesure » et « En série » : nature exacte des pièces.
- **Les listes de chaque métier** (brides, rênes, sangles, banquettes, matelas, selles) : déduites
  des activités déclarées et des photos, pas confirmées.
- « près de Villedieu-les-Poêles », le déroulé d'une commande (devis avant travail), les délais.
- L'**avis Google cité** sur l'accueil : d'accord pour le reprendre ?
- La **directrice de la publication** (Ghislaine Coquelin) et l'accord sur les mentions légales.
- Les **photos originales** en haute définition, et à qui elles appartiennent (mentions légales :
  « appartiennent à L'Atelier du Cuir »).
- La **mesure d'audience** : l'accord de l'atelier, et la clause de sous-traitance RGPD dans le devis
  (le studio héberge les statistiques). La page confidentialité annonce 25 mois de conservation au
  plus, reprise de Colombier : vérifier que l'instance Umami l'applique.

## Avant la mise en ligne

Seulement sur demande de Yanis, après accord de l'atelier :

1. Choisir le domaine, ajouter le DNS, le vérifier avec un résolveur public (`nslookup <domaine> 1.1.1.1`).
2. Retirer `X-Robots-Tag` de `deploy/securite.conf` ; ajouter `robots.txt`, `sitemap.xml`, la balise
   `canonical` et une image `og:image` (adresses absolues, donc avec le domaine).
3. Fait le 11/12/2026 : Traefik garde l'IP, la page et le navigateur six mois ;
   `site/confidentialite.html` le dit désormais (nginx, lui, n'écrit pas l'IP).
4. Confirmer l'hébergeur dans les mentions légales (OVH, comme les autres sites du studio).
5. **Umami**, fait le 11/12/2026 : site « L'Atelier du Cuir » créé dans `https://analytics.drekky.fr`,
   identifiant `131a92ac-12e1-481f-9cb8-20e7c6c795b7`, posé avec `data-domains="atelierducuir.drekky.fr"`
   dans les 4 pages. Le traceur n'envoie rien depuis un autre domaine (aperçu local, GitHub Pages).
6. `DOMAINE=<domaine> docker compose up -d --build`, puis la liste de contrôle de mise en ligne du studio.
7. **Kuma**, fait le 11/12/2026 : moniteur id 11 sur `https://atelierducuir.drekky.fr/` (60 s,
   2 réessais, alerte Telegram) ; site inscrit dans `~/apps/verifications/sites.json` et
   `~/SERVEUR_DOCUMENTATION.md`.

## Limites connues

- Docker n'était pas lancé sur le poste le 11/12 : l'image nginx n'a **pas été construite ni
  essayée**. L'aperçu local applique les mêmes en-têtes (lus dans `securite.conf`) et les mêmes
  adresses propres, mais ce n'est pas nginx.
- Les photos viennent de la fiche Google (recompressées par Google), pas des originaux.
- Dépôt public `Yanis1650/site_atelier`, avec GitHub Pages actif sur `main` (racine) : ce qui est
  poussé sur `main` y est publié. Le site est dans `site/`, avec des liens absolus (`/css/...`) :
  servi par Pages sous `/site_atelier/site/`, il s'afficherait sans styles.
