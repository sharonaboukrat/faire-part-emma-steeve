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
    invite: "Ont le plaisir de vous inviter à célébrer leur mariage",
    venue: "Château de Nans",
    place: "Nans-les-Pins, Provence"
  },

  countdown: {
    title: "Compte à rebours",
    labels: ["Jours", "Heures", "Minutes", "Secondes"],
    signature: "À très vite !"
  },

  /* Photo des mariés dans le médaillon ovale.
     - photo : chemin de l'image (ex. "assets/img/couple.jpg"), ou "" pour masquer.
     - scratch : true = l'invité gratte la feuille nacrée pour révéler la photo. */
  portrait: {
    photo: "assets/img/couple.jpg",
    scratch: true,
    scratchLabel: "Gratter",
    hint: "Grattez délicatement le médaillon pour découvrir la photo"
  },

  /* ---------------------------------------------------------------- */
  /* DEUX PAGES DE LIEUX : 1) Mairie d'Antibes, 2) Château de Nans */
  mairieLocation: {
    title: "Cérémonie Civile",
    name: "Mairie d’Antibes",
    time: "À 11h00",
    address: "Cours Masséna, 06600 Antibes",
    description: "Nous nous unirons civilement à la Mairie d’Antibes avant de vous retrouver en Provence pour la suite des festivités.",
    buttonLabel: "Adresse",
    mapsQuery: "Hôtel de Ville, Cours Masséna, 06600 Antibes, France"
  },

  location: {
    title: "Lieu de Réception",
    name: "Château de Nans",
    time: "À 17h00",
    address: "Route de Sainte-Baume, 83860 Nans-les-Pins, Provence",
    description: "Au pied du massif de la Sainte-Baume, le Château de Nans nous accueillera au cœur de son domaine pour la cérémonie, le cocktail, le dîner et la soirée.",
    buttonLabel: "Adresse",
    mapsQuery: "Château de Nans, 83860 Nans-les-Pins, France"
  },

  /* ---------------------------------------------------------------- */
  day: {
    title: "The Day",
    subtitle: "Une journée inoubliable, du premier « Oui » jusqu’au bout de la nuit",
    steps: [
      { time: "11:00", title: "Cérémonie civile", place: "Mairie d’Antibes", icon: "assets/img/icon_rings.png" },
      { time: "17:00", title: "Cérémonie", place: "Château de Nans", icon: "assets/img/icon_arch.png",
        note: "Nous vous remercions de bien vouloir être présents à 17h00 précises." },
      { time: "18:30", title: "Cocktail", place: "Dans les jardins du Château", icon: "assets/img/icon_champagne.png" },
      { time: "20:00", title: "Dîner", place: "Sous les étoiles", icon: "assets/img/icon_dinner.png" },
      { time: "22:00", title: "Let's Dance", place: "Jusqu’au bout de la nuit", icon: "assets/img/icon_dance.png" }
    ]
  },

  /* ---------------------------------------------------------------- */
  dressCode: {
    title: "Dress Code",
    style: "Tenue de Gala",
    tagline: "Dress to Impress",
    lead: "Soyez sur votre 31, nous avons tellement hâte de vous découvrir dans vos plus belles tenues !",
    text: "Nous vous invitons à revêtir vos plus belles tenues de gala : robes longues de soirée, costumes élégants et raffinement seront de mise.",
    colors: "Toutes les couleurs sont les bienvenues, à l’exception du blanc, de ses nuances et du jaune.",
    moodboard: []
  },

  /* ---------------------------------------------------------------- */
  /* SECTIONS FACULTATIVES — masquées tant qu'elles ne sont pas remplies */
  transportation: {
    enabled: true,
    title: "Transports",
    paragraphs: [],
    button: { label: "", url: "" }
  },

  stay: {
    enabled: true,
    title: "Hébergements",
    intro: "",
    hotels: []
  },

  practical: {
    enabled: true,
    title: "Informations pratiques",
    items: []
  },

  note: {
    enabled: true,
    title: "Un mot des mariés",
    paragraphs: []
  },

  /* ---------------------------------------------------------------- */
  rsvp: {
    title: "RSVP",
    subtitle: "Serez-vous des nôtres ?",
    text: [
      "Nous avons hâte de partager cette journée inoubliable à vos côtés.",
      "Merci de bien vouloir confirmer votre présence."
    ],
    deadline: "avant le 1er mai 2027",
    provider: "netlify",
    endpoint: ""
  },

  /* ---------------------------------------------------------------- */
  closing: {
    withLove: "Avec tout notre amour,",
    signature: "Emma & Steeve",
    replay: "Refermer l’invitation"
  },

  music: {
    src: "",
    autoplayOnOpen: true,
    volume: 0.55
  }
};
