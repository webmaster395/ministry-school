import type { ApestCode } from "./config";

export type ApestReportProfile = {
  description: string[];
  characteristics: string[];
  strengths: Array<{ title: string; description: string }>;
  impact: { title: string; description: string };
  functions: Array<{ title: string; description: string }>;
  blindSpots: Array<{ title: string; description: string }>;
};

export type ApestReportPrototype = {
  dominantCode: ApestCode;
  secondaryCode: ApestCode;
  name: string;
  shortTitle: string;
  summary: string;
  dominant: ApestReportProfile;
  secondary: {
    description: string[];
    contributions: Array<{ title: string; description: string }>;
  };
  combination: {
    description: string[];
    particularities: string[];
    complementarity: {
      dominant: string;
      secondary: string;
      synthesis: string;
    };
  };
};

export const APOSTOLIC_TEACHING_PROTOTYPE: ApestReportPrototype = {
  dominantCode: "A",
  secondaryCode: "T",
  name: "L’architecte pédagogue",
  shortTitle: "Ouvrir un chemin, puis aider les autres à le comprendre.",
  summary: "Ta sensibilité apostolique te pousse à imaginer, initier et faire avancer. Ta sensibilité doctorale apporte de la profondeur, de la clarté et le désir de transmettre. Ensemble, elles dessinent un profil capable de transformer une intuition en vision structurée, puis une vision en chemin praticable pour les autres.",
  dominant: {
    description: [
      "Tu sembles particulièrement attentive à ce qui pourrait exister demain. Là où d’autres voient une situation établie, tu repères souvent un passage possible, une initiative à lancer ou une organisation à faire évoluer.",
      "Cette sensibilité ne se limite pas au goût de la nouveauté. Elle cherche à mettre les personnes, les idées et les ressources en mouvement autour d’une mission. Tu peux te sentir stimulée lorsqu’il faut poser une direction, franchir une frontière ou construire un cadre qui permettra à d’autres d’agir.",
      "À maturité, cette énergie devient une capacité à ouvrir des espaces, à mobiliser sans contrôler et à préserver le sens du projet pendant sa croissance.",
    ],
    characteristics: [
      "Tu regardes spontanément l’ensemble avant les détails.",
      "Tu détectes rapidement les possibilités de développement.",
      "Tu apprécies les environnements où quelque chose reste à inventer.",
      "Tu relies volontiers vision, personnes et organisation.",
      "Tu acceptes plus facilement que d’autres une part d’incertitude.",
      "Tu cherches des solutions capables d’être transmises et multipliées.",
    ],
    strengths: [
      { title: "Donner une direction", description: "Tu peux formuler un horizon qui rassemble et aide chacun à comprendre vers quoi avancer." },
      { title: "Initier", description: "Tu sais souvent transformer une intuition encore fragile en première étape concrète." },
      { title: "Mobiliser", description: "Ton énergie peut réveiller l’élan des autres et les aider à prendre leur place dans une mission commune." },
      { title: "Structurer pour grandir", description: "Tu réfléchis naturellement aux cadres, aux relais et aux ressources nécessaires pour qu’une initiative dure." },
    ],
    impact: {
      title: "Tu aides une communauté à ne pas confondre stabilité et immobilité.",
      description: "Ta contribution peut ouvrir de nouveaux terrains de mission, renouveler des manières de servir et faire émerger des responsables. Elle porte pleinement du fruit lorsqu’elle associe audace, écoute et patience envers les personnes qui ont besoin de temps pour entrer dans la vision.",
    },
    functions: [
      { title: "Explorer", description: "Repérer les territoires, les publics et les besoins encore peu rejoints." },
      { title: "Fonder", description: "Poser une vision, des valeurs et des bases suffisamment claires pour commencer." },
      { title: "Relier", description: "Créer des ponts entre personnes, compétences, ministères et ressources." },
      { title: "Équiper", description: "Faire grandir des personnes capables de porter la mission à leur tour." },
      { title: "Adapter", description: "Faire évoluer les formes sans perdre le cœur de la mission." },
    ],
    blindSpots: [
      { title: "Aller trop vite", description: "Ce qui est évident pour toi peut demander davantage d’explications, de temps et d’appropriation aux autres." },
      { title: "Multiplier les commencements", description: "L’attrait d’une nouvelle possibilité peut détourner ton attention du suivi nécessaire à ce qui existe déjà." },
      { title: "Réduire les personnes à leur fonction", description: "Une vision forte peut faire oublier les rythmes, les émotions et les besoins relationnels de l’équipe." },
      { title: "Porter seule", description: "Lorsque tu vois loin, tu peux être tentée de décider avant d’avoir réellement partagé le discernement." },
      { title: "Confondre résistance et manque de foi", description: "Une objection peut parfois protéger le projet, révéler un angle mort ou améliorer sa mise en œuvre." },
    ],
  },
  secondary: {
    description: [
      "Ta sensibilité doctorale ajoute une recherche de compréhension à ton élan apostolique. Tu ne veux pas seulement que les choses avancent. Tu veux aussi saisir pourquoi elles fonctionnent, rendre les idées intelligibles et transmettre des repères solides.",
      "Cette sensibilité peut t’aider à ralentir suffisamment pour clarifier une intuition, nommer les principes qui la soutiennent et équiper les personnes afin qu’elles ne dépendent pas uniquement de ta vision.",
    ],
    contributions: [
      { title: "Clarifier la vision", description: "Tu peux transformer une idée vaste en langage précis, en principes et en étapes compréhensibles." },
      { title: "Donner de la profondeur", description: "Tu examines les fondations d’un projet pour vérifier sa cohérence biblique, humaine et pédagogique." },
      { title: "Rendre transmissible", description: "Tu aides les autres à comprendre suffisamment bien pour pouvoir agir, expliquer et former à leur tour." },
    ],
  },
  combination: {
    description: [
      "Cette combinaison unit le mouvement et la compréhension. Tu peux être attirée par les projets qui demandent à la fois une vision nouvelle et un important travail de formulation.",
      "Ton apport particulier consiste à ne pas séparer la stratégie du sens. Tu peux concevoir un chemin, en expliquer la logique et créer les ressources qui permettront à d’autres de l’emprunter sans perdre l’intention initiale.",
      "Lorsque les deux sensibilités coopèrent avec maturité, tu ne te contentes pas de lancer une œuvre. Tu construis une pensée, une culture et une méthode capables de servir au-delà de ta propre présence.",
    ],
    particularities: [
      "Tu apprends volontiers en expérimentant, puis tu formalises ce que l’expérience t’a enseigné.",
      "Tu peux faire dialoguer vision globale et précision conceptuelle.",
      "Tu apprécies les projets qui demandent de créer un modèle, un parcours ou une méthode.",
      "Tu peux devenir une voix de référence lorsque ton expertise reste reliée au terrain.",
      "Tu portes naturellement la question de la transmission et de la multiplication.",
    ],
    complementarity: {
      dominant: "L’apostolique ouvre le passage, rassemble les ressources et met la mission en mouvement.",
      secondary: "La doctorale clarifie les fondations, organise la compréhension et rend le chemin transmissible.",
      synthesis: "Ensemble, elles peuvent faire naître des initiatives à la fois audacieuses, compréhensibles et capables de durer.",
    },
  },
};
