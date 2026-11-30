/* ==========================================================================
   FAIRE-PART EMMA & STEEVE — FICHIER DE CONTENU
   --------------------------------------------------------------------------
   Tout le contenu modifiable se trouve ici. Aucune autre modification n'est
   nécessaire pour changer un texte, une date, activer / désactiver une
   section ou ajouter la musique, la photo ou le moodboard.

   Règle : une section facultative dont "enabled" vaut false OU dont le
   contenu est vide n'apparaît PAS dans la version publique.
   ========================================================================== */

window.INVITATION = {

  couple: {
    bride: "Emma",
    groom: "Steeve",
    initials: ["E", "S"],
    // Date/heure utilisée par le compte à rebours (heure de Paris)
    weddingDateISO: "2027-08-20T17:00:00+02:00",
    dateLong: "Vendredi 20 août 2027",
    dateShort: "20.08.2027"
  },

  /* ---------------------------------------------------------------- */
  hero: {
    together: "Together with their loved ones",
    invite: "Ont le plaisir de vous inviter à célébrer leur mariage",
    venue: "Château de Nans",
    place: "Nans-les-Pins, Provence"
  },

  countdown: {
    title: "Countdown",
    labels: ["Jours", "Heures", "Minutes", "Secondes"],
    signature: "See you soon!"
  },

  /* Photo des mariés dans le médaillon ovale.
     - photo : chemin de l'image (ex. "assets/img/couple.jpg"), ou "" pour masquer.
     - scratch : true = l'invité gratte la feuille argentée pour révéler la photo
       (comme dans la vidéo de référence). */
  portrait: {
    photo: "assets/img/couple.jpg",
    scratch: true,
    scratchLabel: "Scratch",
    hint: "Grattez pour découvrir"
  },

  /* ---------------------------------------------------------------- */
  location: {
    title: "Location",
    name: "Château de Nans",
    address: "83860 Nans-les-Pins, Provence, France",
    website: "https://chateaudenans.com",
    // Requête utilisée pour les itinéraires (Apple Plans / Google Maps / Waze)
    mapsQuery: "Château de Nans, 83860 Nans-les-Pins, France",
    // Mairie d'Antibes : renseigner l'adresse exacte quand elle sera connue.
    mairie: {
      label: "Mairie d'Antibes",
      address: "",                       // ex. "Cours Masséna, 06600 Antibes"
      mapsQuery: "Mairie d'Antibes, 06600 Antibes, France"
    }
  },

  /* ---------------------------------------------------------------- */
  day: {
    title: "The Day",
    steps: [
      { time: "11:00", title: "Cérémonie civile", place: "Mairie d'Antibes", icon: "assets/img/icon_rings.png" },
      { time: "17:00", title: "Cérémonie", place: "Château de Nans", icon: "assets/img/icon_arch.png",
        note: "Nous vous remercions de bien vouloir être présents à 17h00 précises." },
      { time: "18:30", title: "Cocktail", place: "", icon: "assets/img/icon_champagne.png" },
      { time: "20:00", title: "Dîner", place: "", icon: "assets/img/icon_dinner.png" },
      { time: "22:00", title: "Let's Dance", place: "", icon: "assets/img/icon_dance.png" }
    ]
  },

  /* ---------------------------------------------------------------- */
  dressCode: {
    title: "Dress Code",
    style: "Gala Attire",
    tagline: "Dress to Impress",
    lead: "Une journée d’exception mérite une tenue d’exception.",
    text: "Nous vous invitons à revêtir vos plus belles tenues de gala : robes longues de soirée, costumes élégants et raffinement seront de mise.",
    colors: "Toutes les couleurs sont les bienvenues, à l’exception du blanc, de ses nuances et du jaune.",
    // Moodboard : liste d'images (ex. ["assets/moodboard/1.jpg", ...]).
    // Tant que la liste est vide, le bouton « Dress Code Inspiration » est masqué.
    moodboard: []
  },

  /* ---------------------------------------------------------------- */
  /* SECTIONS FACULTATIVES — masquées tant qu'elles ne sont pas remplies */
  transportation: {
    enabled: true,
    title: "Transportation",
    paragraphs: [],                // ex. ["Une navette partira de ...", "..."]
    button: { label: "", url: "" }
  },

  stay: {
    enabled: true,
    title: "Where to Stay",
    intro: "",
    hotels: []                     // ex. [{ name: "Hôtel ...", details: ["...", "..."], url: "https://..." }]
  },

  practical: {
    enabled: true,
    title: "Informations pratiques",
    items: []                      // ex. [{ title: "Parking", text: "..." }]
  },

  note: {
    enabled: true,
    title: "Un mot des mariés",
    paragraphs: []                 // ex. ["Chers amis, ..."]
  },

  /* ---------------------------------------------------------------- */
  rsvp: {
    title: "RSVP",
    subtitle: "Will you celebrate with us?",
    text: [
      "Nous avons hâte de partager cette journée inoubliable à vos côtés.",
      "Merci de bien vouloir confirmer votre présence."
    ],
    // Date limite affichée (texte libre) — facilement modifiable
    deadline: "avant le 1er mai 2027",
    /* Destination des réponses :
       - "netlify" : Netlify Forms (réponses visibles dans le tableau de bord
         Netlify des mariés, notifications e-mail possibles). Voir README.
       - "endpoint" : URL d'un script Google Apps Script (ou autre) qui reçoit
         un POST — renseigner "endpoint". Voir README. */
    provider: "netlify",
    endpoint: ""
  },

  /* ---------------------------------------------------------------- */
  closing: {
    withLove: "With love,",
    signature: "Emma & Steeve",
    replay: "Refermer l’invitation"
  },

  /* Musique de fond : mettre le chemin d'un fichier (ex. "assets/audio/musique.mp3").
     Vide = aucune commande audio affichée. La musique démarre à l'ouverture
     du cachet si autoplayOnOpen vaut true (geste de l'invité requis par les navigateurs). */
  music: {
    src: "",
    autoplayOnOpen: true,
    volume: 0.55
  }
};
