export const APEST_CODES = ["A", "P", "E", "S", "T"] as const;

export type ApestCode = (typeof APEST_CODES)[number];
export type ApestScores = Record<ApestCode, number>;
export type ApestScoreUnit = "raw" | "percentage";

export type ApestProfile = {
  code: ApestCode;
  label: string;
  shortLabel: string;
  subtitle: string;
  color: string;
  ink: string;
  icon: string;
  resultArtwork: string;
  description: string;
  recognitionSigns: string[];
  strengths: string[];
  watchPoints: string[];
  christAsModel: { description: string; reference: string };
  biblicalExamples: string[];
  reflection: string;
  multiplication: { description: string; question: string };
};

export const APEST_EDITORIAL = {
  adaptedSource: "D’après Douglas Witherup, Multipliers: Unlocking the Five Mindsets of Multiplication, chapitre 6, p. 90-91.",
  openingQuote: {
    text: "Le lieu où Dieu t’appelle est celui où ta joie profonde rencontre la faim profonde du monde.",
    author: "Frederick Buechner",
    reference: "Cité dans Douglas Witherup, Multipliers: Unlocking the Five Mindsets of Multiplication, p. 75. Traduction française.",
  },
  leadershipQuote: {
    text: "Le leadership n’est pas une fin en soi, c’est un moyen d’activer les autres.",
    author: "Douglas Witherup",
    reference: "Multipliers: Unlocking the Five Mindsets of Multiplication, p. 86. Traduction française.",
  },
  multiplicationConclusion: {
    title: "De la découverte à la multiplication",
    description: "Découvrir tes sensibilités ministérielles n’est qu’un point de départ. L’enjeu est de les développer, de les mettre au service des autres et de contribuer à équiper d’autres personnes pour l’œuvre du ministère.",
    questions: [
      "À la lumière de ton profil APEST, qu’est-ce que Dieu a déjà placé en toi que tu pourrais développer et multiplier ?",
      "Comment pourrais-tu équiper d’autres personnes pour qu’elles participent à l’œuvre du ministère ?",
    ],
    reference: "Éphésiens 4.11-13",
  },
} as const;

export const APEST_PROFILES: Record<ApestCode, ApestProfile> = {
  A: {
    code: "A",
    label: "Sensibilité apostolique",
    shortLabel: "apostolique",
    subtitle: "Innovation et entrepreneuriat",
    color: "#c9dc6a",
    ink: "#27302f",
    icon: "/pictos/apotre.png",
    resultArtwork: "/ministeres/apest-result-apostolique.png",
    description: "Tu pourrais te reconnaître dans une personne créative qui aime imaginer ce qui n’existe pas encore. Tu apprécies probablement de lancer de nouvelles initiatives, de construire et d’entreprendre. Tu es souvent davantage stimulé par ce qui pourrait être que par ce qui existe déjà.",
    recognitionSigns: [
      "Tu es souvent la personne qui apporte de nouvelles idées.",
      "Tu aimes lancer de nouvelles visions, de nouveaux projets et de nouvelles initiatives.",
      "Tu as plus d’idées que de temps pour les réaliser.",
      "Tu aimes commencer de nouvelles choses, même si tu ne les termines pas toujours.",
    ],
    strengths: [
      "Imaginer de nouvelles possibilités.",
      "Initier de nouveaux projets.",
      "Transformer des idées en réalisations concrètes.",
      "Entreprendre pour contribuer à l’expansion du Royaume de Dieu.",
    ],
    watchPoints: [
      "Apprendre à distinguer tes bonnes idées de celles que Dieu t’inspire.",
      "Prendre le temps de te déconnecter et de mettre ton esprit au repos.",
      "Cultiver la patience envers les personnes qui ne partagent pas immédiatement ta vision ou ton rythme.",
      "Veiller à ne pas multiplier les nouveaux projets au détriment de ceux que tu as déjà commencés.",
    ],
    christAsModel: {
      description: "Jésus a été envoyé par le Père pour réconcilier l’humanité avec Dieu. Il incarne parfaitement la dimension apostolique de l’envoi et de la mission.",
      reference: "Hébreux 3.1",
    },
    biblicalExamples: ["Paul"],
    reflection: "Comment Dieu pourrait-il utiliser ce que tu as construit, ou ce que tu souhaites construire, pour étendre son Royaume ?",
    multiplication: {
      description: "Au-delà des projets que tu peux lancer, réfléchis à la manière dont tu peux équiper d’autres personnes pour qu’elles deviennent elles-mêmes capables d’initier, de construire et d’entreprendre.",
      question: "Qui pourrais-tu accompagner pour l’aider à transformer une vision en réalité ?",
    },
  },
  P: {
    code: "P",
    label: "Sensibilité prophétique",
    shortLabel: "prophétique",
    subtitle: "Discernement et réforme",
    color: "#59c9ca",
    ink: "#27302f",
    icon: "/pictos/prophete.png",
    resultArtwork: "/ministeres/apest-result-prophetique.png",
    description: "Tu pourrais te reconnaître dans une personne attentive à ce que Dieu communique et sensible à ce qui ne fonctionne pas dans l’Église ou dans le monde. Tu perçois parfois des choses que les autres ne remarquent pas et ressens le besoin de voir les situations évoluer.",
    recognitionSigns: [
      "Tu es particulièrement sensible à ce qui se passe sur le plan spirituel et culturel.",
      "Tu ressens parfois que quelque chose ne va pas avant même que les autres ne s’en aperçoivent.",
      "Certains de tes rêves te semblent particulièrement significatifs.",
      "Tu es sensible aux injustices et prends souvent la défense des plus vulnérables.",
    ],
    strengths: [
      "Percevoir ce que les autres ne voient pas toujours.",
      "Identifier les situations qui nécessitent un changement.",
      "Encourager les autres à revenir à la fidélité de Dieu.",
      "Oser aborder des sujets difficiles.",
    ],
    watchPoints: [
      "Ne pas penser que tu es la seule personne à comprendre une situation.",
      "Ne pas laisser les imperfections d’une communauté te conduire systématiquement à t’en éloigner.",
      "Veiller à ce que ton intensité et tes exigences ne fragilisent pas tes relations.",
      "Rester en relation avec des personnes qui ne pensent pas comme toi.",
    ],
    christAsModel: {
      description: "Jésus n’est pas simplement venu transmettre un message prophétique. Il est venu accomplir la Loi et les Prophètes.",
      reference: "Matthieu 5.17",
    },
    biblicalExamples: ["Jean-Baptiste"],
    reflection: "Comment peux-tu encourager les autres à revenir à la fidélité de Dieu tout en préservant la qualité de tes relations ?",
    multiplication: {
      description: "Au-delà de ce que tu discernes personnellement, réfléchis à la manière dont tu peux aider les autres à développer leur discernement, à écouter Dieu et à grandir dans leur fidélité.",
      question: "Comment pourrais-tu aider une personne à développer son discernement spirituel ?",
    },
  },
  E: {
    code: "E",
    label: "Sensibilité évangéliste",
    shortLabel: "évangéliste",
    subtitle: "Communication et rassemblement",
    color: "#ee9a9c",
    ink: "#27302f",
    icon: "/pictos/evangeliste.png",
    resultArtwork: "/ministeres/apest-result-evangeliste.png",
    description: "Tu pourrais te reconnaître dans une personne qui aime rencontrer de nouvelles personnes, créer du lien et partager ce qui l’anime. Tu as probablement une facilité à rassembler, à communiquer tes convictions et à inviter les autres à découvrir Jésus.",
    recognitionSigns: [
      "Tu aimes raconter de belles histoires.",
      "C’est souvent chez toi que les gens se retrouvent pour passer un bon moment.",
      "Après la célébration, c’est souvent toi qui prends l’initiative de proposer un repas ensemble.",
      "Tu aimes créer des occasions de réunir les personnes.",
    ],
    strengths: [
      "Créer naturellement de nouveaux liens.",
      "Rassembler autour d’une cause.",
      "Partager l’Évangile avec enthousiasme.",
      "Encourager les autres à découvrir Jésus.",
    ],
    watchPoints: [
      "Approfondir tes relations au-delà des premières rencontres.",
      "Investir dans des relations durables, même lorsque la nouveauté disparaît.",
      "Ne pas uniquement conduire les personnes à Jésus, mais aussi contribuer à leur accompagnement et à leur formation.",
    ],
    christAsModel: {
      description: "Jésus n’a pas seulement annoncé la Bonne Nouvelle. Il est lui-même la Bonne Nouvelle. Dès le début de son ministère, il invite ses disciples à le suivre et à apprendre à conduire d’autres personnes vers lui.",
      reference: "Matthieu 4.19",
    },
    biblicalExamples: ["Philippe", "André"],
    reflection: "Comment peux-tu utiliser ton influence et tes relations pour partager l’Évangile et accompagner durablement les personnes ?",
    multiplication: {
      description: "Au-delà des personnes auxquelles tu partages personnellement l’Évangile, réfléchis à la manière dont tu peux équiper d’autres croyants pour qu’ils apprennent eux aussi à partager leur foi.",
      question: "Qui pourrais-tu encourager et accompagner pour l’aider à partager sa foi ?",
    },
  },
  S: {
    code: "S",
    label: "Sensibilité pastorale",
    shortLabel: "pastorale",
    subtitle: "Accompagnement et soin",
    color: "#f19f00",
    ink: "#27302f",
    icon: "/pictos/pasteur.png",
    resultArtwork: "/ministeres/apest-result-pastorale.png",
    description: "Tu pourrais te reconnaître dans une personne attentive aux besoins des autres, sensible à l’hospitalité et au bien-être de ceux qui t’entourent. Tu remarques probablement les personnes qui ont besoin d’être écoutées, accueillies ou accompagnées.",
    recognitionSigns: [
      "Tu joues souvent le rôle du parent dans ton groupe d’amis.",
      "Les personnes se confient spontanément à toi, même lorsque tu les connais peu.",
      "Tu veux savoir comment les personnes vont réellement, au-delà des apparences.",
      "Tu sais généralement qui est malade, traverse une difficulté ou a besoin d’aide.",
    ],
    strengths: [
      "Identifier les besoins des autres.",
      "Créer un environnement accueillant.",
      "Prendre soin des personnes.",
      "Favoriser des relations harmonieuses.",
    ],
    watchPoints: [
      "Ne pas perdre de vue la mission globale en cherchant à répondre à chaque besoin individuel.",
      "Ne pas prendre systématiquement sur toi les offenses vécues par les autres.",
      "Veiller à ce que la recherche d’harmonie ne ferme pas ton groupe aux nouvelles personnes.",
      "Rester ouvert aux nouvelles initiatives, même lorsqu’elles peuvent provoquer un inconfort temporaire.",
    ],
    christAsModel: {
      description: "Jésus se présente comme le bon berger. Il connaît ses brebis et entretient avec elles une relation personnelle. Il incarne une manière de prendre soin des personnes fondée sur la proximité et la connaissance de chacun.",
      reference: "Jean 10.14",
    },
    biblicalExamples: ["Timothée"],
    reflection: "Comment peux-tu prendre soin des personnes tout en contribuant à la croissance et à l’ouverture de ta communauté ?",
    multiplication: {
      description: "Au-delà des personnes dont tu prends directement soin, réfléchis à la manière dont tu peux apprendre à d’autres à écouter, à accueillir et à accompagner les personnes qui en ont besoin.",
      question: "Comment pourrais-tu transmettre à d’autres ta manière de prendre soin des personnes ?",
    },
  },
  T: {
    code: "T",
    label: "Sensibilité doctorale",
    shortLabel: "doctorale",
    subtitle: "Apprentissage et transmission",
    color: "#e34d1b",
    ink: "#fffdf9",
    icon: "/pictos/docteur.png",
    resultArtwork: "/ministeres/apest-result-doctorale.png",
    description: "Tu pourrais te reconnaître dans une personne qui aime apprendre, approfondir ses connaissances et transmettre ce qu’elle découvre. Tu apprécies probablement de rendre accessibles des sujets complexes et de voir les autres comprendre ce qu’ils ne comprenaient pas auparavant.",
    recognitionSigns: [
      "Tu as plus de livres que de temps pour les lire.",
      "Tu sais transformer une nouvelle compréhension en étapes concrètes.",
      "Tu écoutes des podcasts et as ensuite envie de raconter à tout le monde ce que tu as appris.",
    ],
    strengths: [
      "Approfondir tes connaissances.",
      "Simplifier les sujets complexes.",
      "Transmettre ce que tu as appris.",
      "Aider les autres à mieux comprendre.",
    ],
    watchPoints: [
      "Associer ta recherche de clarté à l’empathie et à la bienveillance.",
      "Rester ouvert aux nouvelles initiatives et à la prise de risque.",
      "Ne pas mesurer la maturité spirituelle uniquement à partir des connaissances ou des comportements.",
      "Veiller à ce que tes interrogations contribuent à faire avancer les projets plutôt qu’à les freiner systématiquement.",
    ],
    christAsModel: {
      description: "Jésus n’a pas seulement enseigné la Parole de Dieu. Il est lui-même la Parole incarnée. Son ministère nous rappelle que la transmission de la vérité ne se limite pas à la connaissance, mais s’exprime également dans la manière de vivre.",
      reference: "Jean 1.1",
    },
    biblicalExamples: ["Salomon", "Jacques"],
    reflection: "Comment peux-tu utiliser tes connaissances pour aider les autres à comprendre et à vivre les réalités du Royaume de Dieu ?",
    multiplication: {
      description: "Au-delà des connaissances que tu transmets, réfléchis à la manière dont tu peux former d’autres personnes pour qu’elles deviennent elles-mêmes capables de comprendre, d’expliquer et de transmettre la Parole de Dieu.",
      question: "Qui pourrais-tu accompagner pour lui apprendre à transmettre ce qu’il découvre dans la Bible ?",
    },
  },
};

export function rankApestScores(scores: ApestScores) {
  const distinctScores = [...new Set(APEST_CODES.map((code) => scores[code]))].sort((left, right) => right - left);
  const dominantScore = distinctScores[0];
  const secondaryScore = distinctScores[1];
  return {
    dominant: APEST_CODES.filter((code) => scores[code] === dominantScore),
    secondary: secondaryScore == null ? [] : APEST_CODES.filter((code) => scores[code] === secondaryScore),
  };
}

export function formatApestCodes(codes: readonly ApestCode[]) {
  const labels = codes.map((code) => APEST_PROFILES[code].shortLabel);
  if (labels.length < 2) return labels[0] ?? "";
  return `${labels.slice(0, -1).join(", ")} et ${labels.at(-1)}`;
}

export function parseApestScores(value: unknown): ApestScores | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const scores = Object.fromEntries(APEST_CODES.map((code) => [code, Number(source[code])])) as ApestScores;
  return APEST_CODES.every((code) => Number.isFinite(scores[code])) ? scores : null;
}
