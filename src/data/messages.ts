/**
 * Tous les textes de l'expérience. Volontairement universels :
 * aucun prénom, aucun genre imposé, aucune donnée personnelle.
 */

export const DOSSIER_NUMBER = '251225'
export const EDITION = '2026'

export const intro = {
  classified: 'CLASSIFIED TRANSMISSION',
  incoming: 'INCOMING MESSAGE',
  lines: ['Certaines surprises ne se trouvent pas sous un sapin…', 'Certaines doivent être découvertes.'],
  title: 'THE SECRET GIFT',
  subtitle: `CHRISTMAS EDITION ${EDITION}`,
  cta: "Commencer l'expérience",
} as const

export const transmission = {
  header: [
    'TRANSMISSION SÉCURISÉE',
    `DOSSIER N° ${DOSSIER_NUMBER}`,
    '',
    'STATUT : DESTINATAIRE IDENTIFIÉ',
    'NIVEAU DE CONFIDENTIALITÉ : ÉLEVÉ',
  ],
  message: [
    'Bonjour,',
    "Si vous êtes arrivé jusqu'ici, ce n'est probablement pas un hasard.",
    'Une mission très particulière vous a été confiée.',
    "Quelqu'un a décidé de vous réserver une surprise.",
    'Mais avant de la découvrir, vous allez devoir prouver que vous êtes digne de la recevoir.',
    'Trois épreuves vous attendent.',
    'Votre mission commence maintenant.',
  ],
  cta: 'Accepter la mission',
} as const

export const briefing = {
  folderLabel: 'TOP SECRET',
  missions: [
    { code: 'MISSION 01', name: 'OBSERVATION', detail: 'Le code secret' },
    { code: 'MISSION 02', name: 'RÉFLEXION', detail: 'Le message invisible' },
    { code: 'MISSION 03', name: 'DÉDUCTION', detail: 'Le dernier verrou' },
  ],
  lines: ['Trois étapes.', 'Trois défis.', 'Une seule récompense.'],
  objective: 'Votre objectif : découvrir ce qui se cache derrière ce mystérieux cadeau.',
  chooseLevel: 'Choisissez votre niveau',
  chooseFirst: 'Choisissez un niveau',
  cta: 'Lancer le premier défi',
} as const

export const chest = {
  suspense: 'Analyse de la serrure…',
  granted: ['TROIS ÉPREUVES VALIDÉES.', 'ACCÈS AU COFFRE AUTORISÉ.'],
  congrats: 'FÉLICITATIONS !',
  discovered: 'Vous venez de découvrir votre cadeau de Noël.',
  cta: 'Révéler le contenu',
} as const

export const reveal = {
  selected: 'VOUS AVEZ ÉTÉ SÉLECTIONNÉ(E) POUR RECEVOIR :',
  gift: 'UN CADEAU MYSTÈRE.',
  quote: "Parce que Noël est aussi l'occasion de faire plaisir, même sans connaître toute l'histoire d'une personne.",
  merry: `JOYEUX NOËL ${EDITION} !`,
  wish: 'Que cette fin d’année vous apporte de belles surprises, de la réussite et beaucoup de bonheur.',
  cta: 'Découvrir mon cadeau',
  physical: 'Votre cadeau physique vous attend.',
  next: 'Recevoir mon certificat',
} as const

export const certificate = {
  title: 'CERTIFICAT OFFICIEL',
  subtitle: 'THE SECRET GIFT EXPERIENCE',
  body: "Le présent document certifie que son détenteur a réussi les trois épreuves de l'expérience Secret Gift et a officiellement débloqué son cadeau de Noël 2026.",
  level: 'NIVEAU : EXPERT DU MYSTÈRE',
  date: 'Décembre 2026',
  signature: 'THE SECRET GIFT TEAM',
  download: 'Télécharger le certificat (PDF)',
  next: 'Une dernière transmission',
} as const

export const future = {
  eyebrow: 'Enveloppe scellée · À ouvrir en 2027',
  title: 'Le message du futur',
  open: "Ouvrir l'enveloppe",
  another: 'Une autre prédiction',
  next: 'Terminer la mission',
  predictions: [
    'En 2027, une excellente surprise vous attend. Malheureusement, nous ne pouvons pas vous révéler si elle concerne votre carrière, vos finances ou votre prochain repas.',
    'En 2027, une imprimante fonctionnera du premier coup en votre présence. Les témoins n’en reviendront pas.',
    'En 2027, un lundi matin se passera étonnamment bien. Les scientifiques cherchent encore à comprendre pourquoi.',
    'En 2027, quelqu’un vous dira « tu avais raison ». Pensez à faire une capture d’écran.',
    'En 2027, vous retrouverez un objet perdu depuis des mois, exactement là où vous l’aviez déjà cherché trois fois.',
    'En 2027, le Wi-Fi sera de votre côté. Au moins les jours qui comptent vraiment.',
    'En 2027, vos idées feront plus de bruit que la machine à café. Ce qui n’est pas peu dire.',
    'En 2027, une réunion se terminera cinq minutes en avance. Profitez-en, cela n’arrivera qu’une fois.',
  ],
} as const

export const finale = {
  quote: ['Le plus beau des cadeaux', 'n’est pas toujours celui que l’on attend.'],
  merry: 'Joyeux Noël !',
  title: 'THE SECRET GIFT',
  edition: `${EDITION} EDITION`,
  replay: "Rejouer l'expérience",
} as const
