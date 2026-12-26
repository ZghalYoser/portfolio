# Portfolio de Yossra Zghal

Développeuse Full Stack. Un avion part de Sfax, passe par Budapest, Grenoble et Nice, et arrive à Monaco : mon parcours raconté sur une carte. L'avion grandit à chaque étape : papier, hélice, jet.

Site statique en HTML, CSS et JavaScript, en français et en anglais. La carte est faite avec Three.js. Les villes et les avions sont des images créées avec une IA, à partir de photos des vrais lieux. Polices : Manrope et B612, la police libre dessinée pour les cockpits d'Airbus.

## Lancer le site
`python3 -m http.server`, puis ouvrir http://localhost:8000. Si on ouvre le fichier directement, la carte est remplacée par de simples images.

## Fichiers
| Fichier | Rôle |
|---|---|
| `index.html` | La page : textes, styles et animations |
| `portrait.webp`, `timbre.webp` | La photo détourée |
| `mer.webp`, `brume.webp`, `cumulus*.webp`, `avion-*.webp` | Le ciel et les trois avions |
| `voyage.js` | La carte (fichier généré) |
| `source-voyage/` | Le code source de la carte |
| `carte-*.webp`, `baigneurs-*.webp` | Les maquettes des villes posées sur la carte |
| `logos.webp` | Les logos des technologies (devicon, licence MIT) |
| `etape-*.webp` | Les villes, si le navigateur ne peut pas afficher la carte |

## Modifier
- Textes français : dans la page. Textes anglais : dans l'attribut `data-en` de la même balise.
- Voyage, compétences et diplômes : listes `trip`, `skills` et `edu` dans `index.html`.
- Carte : modifier `source-voyage/vol.js`, puis `npm install` et `npm run build` dans ce dossier.
