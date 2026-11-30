# Faire-Part Digital — Emma & Steeve (20.08.2027)

Tout le contenu modifiable du faire-part est centralisé dans un seul fichier : [`js/config.js`](js/config.js).

## 1. Personnalisation rapide (`js/config.js`)

- **Photographie des mariés** : remplacez `assets/img/couple.jpg` par une autre photographie (ou changez `portrait.photo` dans `js/config.js`). Si `portrait.scratch` vaut `true`, l'invité gratte la feuille argentée *« Scratch »* pour révéler la photo, comme dans la vidéo de référence.
- **Adresse exacte de la Mairie d'Antibes** : renseignez `location.mairie.address` dès que vous souhaitez l'afficher.
- **Moodboard Dress Code** : déposez vos visuels dans `assets/img/` et ajoutez leurs chemins dans `dressCode.moodboard: ["assets/img/look1.jpg", ...]`. Le bouton *« Dress Code Inspiration »* s'affichera automatiquement dès que la liste contient au moins une image.
- **Sections facultatives** (*Transportation*, *Where to Stay*, *Informations pratiques*, *Un mot des mariés*) : elles sont masquées dans la version publique tant que leurs listes sont vides. Remplissez-les dans `js/config.js` pour qu'elles apparaissent automatiquement avec leurs gravures et encadrements gaufrés.
- **Musique de fond** : déposez votre fichier audio (ex. `assets/audio/musique.mp3`) et renseignez `music.src: "assets/audio/musique.mp3"`. La musique démarre au toucher du cachet de cire et un discret bouton de contrôle apparaît en bas de l'écran.
- **Date limite RSVP** : modifiez `rsvp.deadline` dans `js/config.js`.

---

## 2. Centralisation réelle des réponses RSVP

Le formulaire RSVP est configuré pour fonctionner sans simulation selon deux modes au choix :

### Option A — Hébergement sur Netlify (zéro configuration de code)
Le formulaire HTML porte déjà les attributs `data-netlify="true"` et `name="rsvp-emma-steeve"`, et le fichier [`netlify.toml`](netlify.toml) est prêt.
1. Déposez le dossier du projet sur [Netlify](https://app.netlify.com/) (par glisser-déposer ou via Git).
2. Netlify détecte automatiquement le formulaire **`rsvp-emma-steeve`**.
3. Toutes les réponses des invités sont centralisées dans l'espace privé des mariés : **Netlify Dashboard → Forms → `rsvp-emma-steeve`** (export CSV en un clic + notifications e-mail dans *Project configuration → Notifications → Form submission notifications*).

### Option B — Centralisation directe dans un Google Sheet privé des mariés
Si vous hébergez le site ailleurs (Vercel, OVH, GitHub Pages…) ou souhaitez un tableau Google Sheets en temps réel :
1. Créez un Google Sheet avec les colonnes : `Date`, `Nom & Prénom`, `Présence`, `Cérémonie civile`, `Réception Château`, `Allergies`, `Message`.
2. Ouvrez **Extensions → Apps Script** et collez :
   ```javascript
   function doPost(e) {
     var p = e.parameter;
     SpreadsheetApp.getActiveSpreadsheet().getActiveSheet().appendRow([
       new Date(),
       p.nom_prenom || "",
       p.presence || "",
       p.ceremonie_civile || "",
       p.reception_chateau || "",
       p.allergies || "",
       p.message || ""
     ]);
     return ContentService.createTextOutput(JSON.stringify({ ok: true }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. Cliquez sur **Déployer → Nouveau déploiement → Application Web** (*Exécuter en tant que : Moi*, *Qui a accès : Tout le monde*) et copiez l'URL générée.
4. Collez cette URL dans `rsvp.endpoint` à l'intérieur de [`js/config.js`](js/config.js).
