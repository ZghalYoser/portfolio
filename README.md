# Portfolio de Yossra Zghal

Développeuse Full Stack. Un avion en papier part de Sfax, passe par Budapest, Grenoble et Nice, et arrive à Monaco : mon parcours raconté sur une carte en 3D.

Site statique en HTML, CSS et JavaScript. La carte et les avions sont faits avec Three.js. Le site est en français et en anglais.

## Lancer le site
Ouvrir `index.html` dans un navigateur.

## Fichiers
| Fichier | Rôle |
|---|---|
| `index.html` | La page : textes, styles et animations |
| `voyage.js` | La carte et les avions en 3D (fichier généré) |
| `source-voyage/` | Le code source de `voyage.js` |

## Modifier
- Textes français : dans la page. Textes anglais : dans l'attribut `data-en` de la même balise.
- Voyage, compétences et diplômes : listes `trip`, `skills` et `edu` dans `index.html`.
- Avion et carte : modifier `source-voyage/vol.js`, puis `npm install` et `npm run build` dans ce dossier.
