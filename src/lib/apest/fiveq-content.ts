import type { ApestCode } from "./config.ts";
import originalContent from "./fiveq-original.en.json" with { type: "json" };

export const FIVEQ_SOURCE_LABEL = "5Q Central";

export type FiveQProfileTranslation = {
  snapshot: string;
  overview: string[];
  characteristics: string[];
  blindSpots: { introduction: string; points: string[] };
  impact: { label: string; heading: string; points: string[]; conclusion: string };
  functions: Array<{ title: string; description: string }>;
};

export type FiveQCombinationTranslation = {
  snapshot: string;
  title: string;
  description: string[];
};

export const FIVEQ_ORIGINAL_CONTENT = originalContent;

const FIVEQ_PROFILE_KEYS = {
  A: "Apostolic",
  P: "Prophetic",
  E: "Evangelistic",
  S: "Shepherding",
  T: "Teaching",
} as const satisfies Record<ApestCode, keyof typeof originalContent.profiles>;

const FIVEQ_COMBINATION_KEYS = {
  A: "apostolic",
  P: "prophetic",
  E: "evangelistic",
  S: "shepherding",
  T: "teaching",
} as const;

export function getFiveQOriginalProfile(code: ApestCode) {
  return originalContent.profiles[FIVEQ_PROFILE_KEYS[code]];
}

export function getFiveQOriginalCombination(dominant: ApestCode, secondary: ApestCode) {
  const key = `${FIVEQ_COMBINATION_KEYS[dominant]}_${FIVEQ_COMBINATION_KEYS[secondary]}` as keyof typeof originalContent.combinations;
  return originalContent.combinations[key] ?? null;
}

export const FIVEQ_PROFILE_TRANSLATIONS: Record<ApestCode, FiveQProfileTranslation> = {
  A: {
    snapshot: "Les personnes de sensibilité apostolique sont des catalyseurs de mouvement. Elles étendent l’Évangile, initient de nouvelles œuvres et entretiennent une vision. Elles mobilisent les autres et prennent soin de la mission de l’Église avec audace stratégique et conviction. Innovation, adaptabilité et multiplication caractérisent leur chemin.",
    overview: [
      "Les personnes de sensibilité apostolique sont particulièrement disposées à voir la situation d’ensemble, à initier de nouvelles expressions du Royaume de Jésus, y compris de nouvelles formes d’Église, et à porter l’Évangile dans de nouveaux lieux. Animées par le Saint-Esprit, elles portent un profond sens de la mission et sont souvent attirées vers les marges, là où l’innovation, le risque et l’esprit pionnier sont nécessaires.",
      "Dans son expression mûre, cette sensibilité catalyse le mouvement. Elle crée un élan, mobilise des responsables et nourrit l’ADN fondateur de l’Église. Elle prend soin de la mission et de la vision, tout en préservant l’intégrité théologique et organisationnelle du corps du Christ. Elle agit volontiers à travers plusieurs systèmes pour aider l’Église à s’adapter, grandir et soutenir des formes saines de vie et de mission.",
      "Elle s’épanouit dans les environnements qui demandent une pensée stratégique, des solutions créatives et une foi audacieuse. Elle joue un rôle important dans le lancement de nouvelles œuvres, l’implantation d’Églises, le développement de responsables et le renouvellement des systèmes.",
    ],
    characteristics: ["Visionnaire et tournée vers l’avenir", "Stimulée par le lancement de nouvelles initiatives", "Capable de franchir des frontières intellectuelles, sociales et culturelles", "Stratégique, innovante et attentive aux systèmes", "Attachée à la multiplication, à l’adaptation et au changement d’échelle", "Peu satisfaite du statu quo et stimulée par le mouvement", "Capable de relations profondes dans des réseaux décentralisés ou translocaux"],
    blindSpots: {
      introduction: "Une sensibilité apostolique encore peu travaillée peut créer des tensions. Points d’attention :",
      points: ["Transformer la vision en dogme", "Contrôler ou manipuler pour obtenir un résultat", "Négliger les dynamiques relationnelles ou émotionnelles", "S’irriter de résultats jugés trop lents", "Se lasser de la routine ou du suivi", "Traiter les personnes comme des moyens plutôt que comme des partenaires", "Résister au retour des autres ou à la redevabilité"],
    },
    impact: {
      label: "Extension : vivre comme une personne envoyée",
      heading: "Ton influence passe par la vision et le mouvement. Laisse ta passion éveiller les autres, tout en créant un espace pour la collaboration, les retours et le soutien. Les autres ne voient pas toujours immédiatement ce que tu vois. Aide-les à relier les éléments.",
      points: ["Porte la vision avec audace, mais ancre-la dans un langage et une stratégie partagés.", "Entoure-toi de sensibilités complémentaires, notamment prophétiques, évangélistes et pastorales, afin de favoriser l’équilibre et la durée."],
      conclusion: "Apprends à envisager à la fois les personnes et les systèmes. Que ton influence concerne une personne ou une organisation entière, ta sensibilité apporte élan et clarté lorsqu’elle demeure enracinée dans l’humilité et le discernement.",
    },
    functions: [
      { title: "Étendre l’Évangile par la mission", description: "Conduire l’Église vers de nouveaux lieux et de nouveaux groupes, en allant vers les frontières." },
      { title: "Semer et transmettre l’ADN d’un mouvement", description: "Implanter et reproduire les valeurs, les pratiques et la vision fondatrices de l’Église." },
      { title: "Garder la vision et la culture", description: "Protéger l’intégrité de la mission en accordant stratégie, valeurs et fondements théologiques." },
      { title: "Mobiliser pour avoir un impact", description: "Activer les personnes, les responsables et les ressources au service d’initiatives audacieuses pour le Royaume." },
      { title: "Ouvrir des chemins et s’adapter", description: "Initier de nouvelles œuvres avec innovation et agilité, en prenant des risques sages pour étendre la mission de Dieu." },
    ],
  },
  P: {
    snapshot: "Les personnes de sensibilité prophétique discernent la vérité, nomment les écarts et appellent à la fidélité. Elles relient la présence de Dieu, la justice et la vie concrète, afin d’aider les personnes et les communautés à s’aligner sur ses intentions.",
    overview: [
      "La sensibilité prophétique est attentive à la voix de Dieu, à la sainteté et à la justice. Elle perçoit les incohérences entre ce qu’une communauté affirme et ce qu’elle vit, puis cherche à rappeler le peuple de Dieu à une relation fidèle avec lui.",
      "Dans son expression mûre, elle ne se contente pas de dénoncer. Elle écoute, discerne, donne un langage à ce qui doit changer et ouvre un chemin de retour. Elle porte une conscience spirituelle et éthique qui aide l’Église à rester fidèle à son appel.",
      "Elle s’épanouit dans la prière, le discernement, l’intercession, la défense des personnes vulnérables et les situations qui demandent courage, clarté et transformation.",
    ],
    characteristics: ["Attentive à la voix et à la présence de Dieu", "Sensible à la justice et à la sainteté", "Capable de percevoir les incohérences", "Directe et courageuse", "Portée vers la prière et l’intercession", "Attachée à une foi vécue", "Disposée à questionner les habitudes", "Motivée par la fidélité plutôt que par le confort"],
    blindSpots: {
      introduction: "Une sensibilité prophétique encore peu travaillée peut perdre la relation qu’elle souhaite servir. Points d’attention :",
      points: ["Confondre conviction et certitude absolue", "Adopter un ton exigeant ou accusateur", "Réduire une situation complexe à une seule cause", "S’isoler de ceux qui pensent autrement", "Voir surtout ce qui ne va pas", "Sous-estimer le temps nécessaire au changement", "Manquer de patience et de douceur"],
    },
    impact: {
      label: "Alignement : vivre à l’écoute de Dieu",
      heading: "Ton influence vient de ta capacité à entendre, discerner et nommer ce qui compte. Laisse ta conviction s’accompagner d’humilité, de patience et d’un véritable amour pour les personnes auxquelles tu t’adresses.",
      points: ["Éprouve ce que tu perçois avec les Écritures et une communauté mûre.", "Associe toute interpellation à une invitation concrète vers la restauration et l’espérance."],
      conclusion: "Ta sensibilité aide une communauté à ne pas perdre son âme. Elle devient féconde lorsque la vérité est portée dans la relation, avec une conscience claire de la grâce.",
    },
    functions: [
      { title: "Discerner la voix de Dieu", description: "Écouter, prier et aider la communauté à reconnaître ce qui demande une réponse fidèle." },
      { title: "Appeler à l’alignement", description: "Nommer l’écart entre les convictions et les pratiques, puis ouvrir un chemin de changement." },
      { title: "Défendre la justice", description: "Rendre visibles les personnes et les réalités que le groupe risque de négliger." },
      { title: "Cultiver la sainteté", description: "Rappeler que l’adoration, le caractère et la mission appartiennent à une même vie." },
      { title: "Porter l’espérance", description: "Transformer la critique en invitation à retrouver le cœur et les intentions de Dieu." },
    ],
  },
  E: {
    snapshot: "Les personnes de sensibilité évangéliste communiquent la Bonne Nouvelle avec clarté et élan. Elles créent des liens, invitent à répondre et mobilisent les personnes pour qu’elles prennent part à la mission de Dieu.",
    overview: [
      "La sensibilité évangéliste est tournée vers les personnes qui ne sont pas encore reliées à l’Évangile ou à la communauté. Elle sait rendre le message accessible, créer une relation et inviter à une réponse personnelle.",
      "Dans son expression mûre, elle associe enthousiasme, intelligence relationnelle et fidélité au message. Elle ne cherche pas seulement une décision immédiate, mais aide la personne à trouver une place, à grandir et à devenir elle-même témoin.",
      "Elle s’épanouit dans les rencontres, la communication, l’hospitalité, le témoignage et les contextes où un message doit rejoindre des personnes diverses.",
    ],
    characteristics: ["Relationnelle et ouverte", "Enthousiaste et communicative", "Attentive aux personnes éloignées", "Capable de raconter et de rendre le message vivant", "Persuasive sans perdre la chaleur", "À l’aise pour inviter à une réponse", "Stimulée par les nouvelles rencontres", "Capable de mobiliser autour d’une cause", "Sensible au langage et au contexte", "Porteuse d’espérance"],
    blindSpots: {
      introduction: "Une sensibilité évangéliste encore peu travaillée peut privilégier la réponse visible au chemin réel de la personne. Points d’attention :",
      points: ["Chercher une décision trop rapide", "Confondre enthousiasme et transformation", "Éviter les questions difficiles", "Se disperser dans de nombreuses relations", "Négliger l’accompagnement après le premier pas", "Adapter le message jusqu’à en perdre l’exigence", "Mesurer la fécondité principalement par le nombre"],
    },
    impact: {
      label: "Invitation : rendre la Bonne Nouvelle accessible",
      heading: "Ton influence passe par la relation, le récit et l’invitation. Écoute l’histoire de la personne, parle dans un langage qu’elle comprend et respecte la liberté de sa réponse.",
      points: ["Crée des ponts entre l’Évangile et les questions réelles des personnes.", "Pense au chemin qui suit l’invitation : appartenance, formation, accompagnement et mission."],
      conclusion: "Ta sensibilité aide l’Église à garder ses portes, son langage et son cœur ouverts. Elle porte du fruit lorsqu’elle transforme la rencontre en chemin durable.",
    },
    functions: [
      { title: "Communiquer la Bonne Nouvelle", description: "Présenter Jésus avec clarté, fidélité et pertinence dans le langage du contexte." },
      { title: "Créer des relations", description: "Aller vers les personnes et construire la confiance nécessaire à une conversation vraie." },
      { title: "Inviter à répondre", description: "Proposer un pas concret sans pression, en respectant le rythme et la liberté de chacun." },
      { title: "Rassembler", description: "Mobiliser des personnes autour d’une espérance, d’une cause et d’une mission partagée." },
      { title: "Équiper des témoins", description: "Aider d’autres croyants à raconter leur foi avec leurs propres mots et dans leur vie ordinaire." },
    ],
  },
  S: {
    snapshot: "Les personnes de sensibilité pastorale cultivent l’appartenance, le soin et la maturité. Elles créent des communautés sûres où les personnes peuvent être connues, accompagnées et formées dans la durée.",
    overview: [
      "La sensibilité pastorale voit les personnes, leurs histoires et leurs besoins. Elle accorde une grande valeur à la relation, à la communauté et aux environnements dans lesquels chacun peut trouver sa place.",
      "Dans son expression mûre, elle protège sans enfermer et accompagne sans rendre dépendant. Elle aide les personnes à grandir en responsabilité, en santé relationnelle et en maturité spirituelle.",
      "Elle s’épanouit dans l’accompagnement, l’hospitalité, le soin, la médiation, le développement communautaire et les responsabilités qui demandent présence et fidélité.",
    ],
    characteristics: ["Relationnelle et empathique", "Attentive aux besoins individuels", "Fidèle dans la durée", "Protectrice et accueillante", "Sensible aux dynamiques du groupe", "Capable d’écouter en profondeur", "Motivée par la croissance des personnes", "Attachée à la paix et à l’unité", "Disposée à créer un environnement sûr"],
    blindSpots: {
      introduction: "Une sensibilité pastorale encore peu travaillée peut confondre soin, contrôle et protection. Points d’attention :",
      points: ["Porter à la place des autres", "Éviter les conflits nécessaires", "Résister au changement pour préserver le confort", "Créer une dépendance relationnelle", "S’épuiser en répondant à tous les besoins", "Fermer involontairement le groupe aux nouveaux venus", "Privilégier l’unité apparente à la vérité"],
    },
    impact: {
      label: "Appartenance : devenir une communauté de soin",
      heading: "Ton influence vient de ta présence, de ton écoute et de ta capacité à faire grandir les personnes. Prends soin sans devenir indispensable, et aide chacun à recevoir puis à offrir ce qu’il a lui-même reçu.",
      points: ["Pose des limites qui rendent ton soin durable et responsabilisant.", "Garde la communauté ouverte à la mission, aux personnes nouvelles et aux changements nécessaires."],
      conclusion: "Ta sensibilité rend visible la patience et la proximité de Dieu. Elle devient pleinement féconde lorsque le soin conduit à la maturité, à la responsabilité et à l’envoi.",
    },
    functions: [
      { title: "Prendre soin des personnes", description: "Accueillir les réalités spirituelles, relationnelles et émotionnelles avec présence et sagesse." },
      { title: "Construire l’appartenance", description: "Créer des relations et des pratiques qui permettent à chacun d’être connu et intégré." },
      { title: "Accompagner la croissance", description: "Marcher avec les personnes vers la guérison, la responsabilité et la maturité." },
      { title: "Protéger la communauté", description: "Poser des limites saines et traiter les dynamiques qui fragilisent les personnes vulnérables." },
      { title: "Former une culture du soin", description: "Équiper toute la communauté afin que l’accompagnement ne repose pas sur quelques personnes." },
    ],
  },
  T: {
    snapshot: "Les personnes de sensibilité doctorale recherchent la compréhension et rendent la vérité accessible. Elles relient les idées, forment les autres et aident la communauté à transformer la connaissance en sagesse vécue.",
    overview: [
      "La sensibilité doctorale est attirée par la vérité, la cohérence et la compréhension. Elle explore les Écritures, les idées et les expériences afin d’en dégager un sens qui puisse être transmis.",
      "Dans son expression mûre, elle ne se contente pas de fournir de l’information. Elle crée des environnements d’apprentissage, adapte sa pédagogie et relie la connaissance à la formation du caractère et à l’action.",
      "Elle s’épanouit dans l’étude, l’enseignement, la formation, la rédaction, la recherche et les situations où une communauté a besoin de fondements clairs.",
    ],
    characteristics: ["Curieuse et portée vers l’étude", "Attachée à la vérité et à la cohérence", "Capable de synthétiser", "Pédagogue et structurée", "Attentive au sens des mots et des concepts", "Désireuse de transmettre", "Capable de relier plusieurs domaines", "Motivée par une compréhension qui transforme"],
    blindSpots: {
      introduction: "Une sensibilité doctorale encore peu travaillée peut séparer la connaissance de la relation et de l’action. Points d’attention :",
      points: ["Reporter l’action jusqu’à tout comprendre", "Corriger avant d’écouter", "Confondre connaissance et maturité", "Rendre un sujet inutilement complexe", "Créer une distance avec les personnes moins académiques", "Privilégier la théorie à la mise en pratique", "Résister aux approches nouvelles tant qu’elles ne sont pas entièrement démontrées"],
    },
    impact: {
      label: "Compréhension : transmettre une vérité qui transforme",
      heading: "Ton influence passe par la clarté, la profondeur et la pédagogie. Pars de ce que les personnes vivent et comprennent déjà, puis aide-les à relier la vérité à une pratique concrète.",
      points: ["Explique avec rigueur sans perdre l’empathie ni le contexte.", "Crée des chemins où l’apprenant peut comprendre, essayer, relire et transmettre à son tour."],
      conclusion: "Ta sensibilité donne des racines et un langage à la communauté. Elle porte le plus de fruit lorsque la connaissance devient sagesse, obéissance et capacité à équiper les autres.",
    },
    functions: [
      { title: "Approfondir les fondements", description: "Étudier les Écritures, les idées et le contexte avec rigueur et humilité." },
      { title: "Rendre la vérité accessible", description: "Organiser et expliquer ce qui paraît complexe dans un langage compréhensible." },
      { title: "Former des disciples", description: "Relier l’apprentissage à la pratique, au caractère et à la vie communautaire." },
      { title: "Préserver la mémoire", description: "Aider la communauté à connaître son histoire, ses convictions et les raisons de ses pratiques." },
      { title: "Équiper des transmetteurs", description: "Former des personnes capables d’adapter et de transmettre à leur tour ce qu’elles ont compris." },
    ],
  },
};

export const FIVEQ_COMBINATION_TRANSLATIONS: Record<string, FiveQCombinationTranslation> = {
  A_P: { snapshot: "L’apostolique prophétique associe une vision audacieuse à une urgence prophétique. Cette combinaison initie le mouvement avec conviction et appelle à s’aligner sur les intentions de Dieu.", title: "Une grande cause appelle un grand mouvement", description: ["Cette combinaison cherche à étendre de façon innovante l’impact propre à une organisation. Dans sa maturité, elle associe passion, engagement, stratégie et vision, puis appelle les autres à rejoindre une intention clairement assumée.", "La clarté des systèmes, de la conception et de la vision apostolique est renforcée par le sentiment d’urgence prophétique. Son expression ressemble souvent à un appel clair à l’action et à la responsabilité.", "Dans la mission de l’Église, elle privilégie l’envoi tout en prenant au sérieux l’incarnation et la contextualisation. Sa confiance dans la vision peut toutefois être reçue comme impersonnelle ou exigeante."] },
  A_E: { snapshot: "L’apostolique évangéliste suscite l’action par une vision convaincante de l’Évangile. Cette combinaison inspire l’engagement, mobilise pour la mission et crée un élan d’expansion.", title: "Je suis appelé à porter la foi aux autres", description: ["Son impact vient d’une compréhension large du message de l’Évangile et de ses implications personnelles et collectives. Orientée vers l’action et portée par l’urgence, cette combinaison recherche des personnes engagées et les invite à rejoindre le mouvement.", "Audacieuse et innovante, elle engage les personnes en les encourageant à prendre des risques ajustés pour la cause. Sa motivation profonde est d’activer la communauté afin qu’elle participe à l’avancée du Royaume de Dieu."] },
  A_S: { snapshot: "L’apostolique pastoral conduit avec vision et avec cœur. Cette combinaison ouvre la mission tout en faisant grandir les personnes dans la communauté.", title: "Dieu a tant aimé le monde, alors je dois aller", description: ["Cette combinaison humanise les causes, la mission et la finalité. Elle relie les personnes à la mission plus large et translocale de l’Église ou de l’organisation, puis les aide à comprendre comment elles peuvent y prendre part.", "Visionnaire et dotée d’une forte intelligence relationnelle, elle sait conduire sans perdre les personnes en chemin. Elle les développe dans un environnement d’apprentissage aventureux, où les défis partagés créent une véritable camaraderie."] },
  A_T: { snapshot: "L’apostolique doctoral ouvre de nouveaux chemins avec profondeur. Cette combinaison communique la vérité avec clarté et équipe les autres pour comprendre et faire avancer la mission.", title: "Nous sommes envoyés, nous devons donc comprendre", description: ["Cette combinaison inspire en communiquant la nécessité d’ouvrir de nouvelles voies. Elle prend le temps de comprendre puis d’expliquer les dynamiques internes de la mission. Elle saisit particulièrement bien les systèmes, les paradigmes et la logique d’ensemble de la foi chrétienne.", "Son amour des idées fondatrices la rend créative dans son langage. Elle privilégie volontiers les apprentissages actifs et l’alternance entre action et relecture.", "Elle cherche à faire avancer la cause de Jésus par une intégration personnelle, mais surtout en franchissant des frontières. Dans sa maturité, elle peut devenir responsable, théologienne de terrain et porteuse de pensée. Pour elle, les idées servent la cause."] },
  P_A: { snapshot: "Le prophétique apostolique est mû par la conviction et la mission. Cette combinaison mobilise les autres pour agir avec audace et engagement au service des intentions de Dieu.", title: "Nous devons aller parce que Dieu le demande", description: ["Cette combinaison s’implique personnellement et accepte le coût de la cause qu’elle porte. Sensible au Saint-Esprit et au cœur de Dieu pour le monde, elle conçoit un plan pour agir et appelle à la foi et à l’obéissance.", "Orientée vers Dieu, la justice et la sainteté, elle voit le monde à travers de grandes causes et peut appeler avec force à s’y aligner. Elle veille à ce que l’Église reste fidèle aux intentions de Dieu.", "Elle associe un sens profond du pourquoi à une perception concrète du comment. Elle défend les voies de Dieu au-delà des seules techniques humaines et concentre souvent son leadership autour de causes exigeantes." ] },
  P_E: { snapshot: "Le prophétique évangéliste associe une vérité audacieuse à un appel chaleureux. Cette combinaison parle avec clarté et compassion pour inviter chacun à prendre part à la mission.", title: "Dieu se soucie des personnes, alors je leur parlerai", description: ["Cette combinaison est consacrée à Dieu et ressent un appel fort à annoncer fidèlement sa mission de réconciliation en Christ.", "La dimension prophétique peut parfois être reçue comme exigeante ou confrontante, mais la chaleur évangéliste aide les personnes à rester engagées dans la cause.", "Dotée d’une forte intelligence relationnelle, elle peut être très persuasive. Sa communication est précise, convaincante et accueillante. Elle désire que les personnes rejointes deviennent elles-mêmes actrices du changement et de la mission du Royaume." ] },
  P_S: { snapshot: "Le prophétique pastoral associe justice et soin. Spirituellement sensible et socialement engagé, il construit des communautés marquées par la miséricorde, la sainteté et l’engagement.", title: "Je prends soin parce que Dieu prend soin", description: ["Cette combinaison croit aux grandes causes humaines et cherche à activer des groupes afin qu’ils aient eux aussi un impact. Elle conduit la communauté vers une conscience sociale, une responsabilité et un changement plus grands, en enracinant les liens dans l’appel de Dieu à la sainteté.", "Elle possède un sens fort de la justice et de la miséricorde. Elle se tient auprès des personnes mises à l’écart et cherche à répondre à leurs besoins avec proximité et grâce.", "Elle désire voir les croyants engagés dans les besoins plus larges de l’humanité. Sa motivation est de faire appartenir les personnes à une communauté d’alliance toujours tournée vers une cause plus grande." ] },
  P_T: { snapshot: "Le prophétique doctoral relie la vérité à l’urgence. Cette combinaison communique des idées fortes avec conviction et appelle à aligner la pensée sur les intentions du Royaume.", title: "La conviction ouvre le chemin d’une compréhension claire", description: ["Cette combinaison porte un fort sentiment d’appel personnel et une compréhension étendue. Elle organise son apprentissage autour de quelques causes ou idées qu’elle croit reçues de Dieu, souvent en lien avec la communauté qu’elle sert.", "Passionnée et déterminée, elle peut influencer la manière dont les autres pensent et décident. Elle sait illustrer les convictions qu’elle transmet, même si son manque de diplomatie peut parfois la faire paraître impersonnelle ou idéologique.", "Sa motivation est de communiquer et d’exprimer le message du Royaume et les intentions plus larges de Dieu." ] },
  E_A: { snapshot: "L’évangéliste apostolique mobilise autour d’une vision convaincante et construit les systèmes qui lui permettent de durer. Cette combinaison veut impliquer les personnes et les placer là où elles contribueront le mieux.", title: "Je dois aller parce qu’ils ont besoin de croire", description: ["Cette combinaison cherche d’abord à rassembler et mobiliser autour d’une vision. Son enthousiasme est communicatif et peut en faire un leadership particulièrement motivant, capable de recruter pour une cause.", "Son appui apostolique lui permet aussi de bâtir des systèmes et des organisations qui incarnent le message et servent la vision. Elle peut ainsi exercer une influence importante dans une communauté.", "Sa motivation générale est d’impliquer les personnes puis de les aider à trouver leur place. Cette association peut fortement contribuer à la croissance d’une Église ou d’une organisation." ] },
  E_P: { snapshot: "L’évangéliste prophétique associe urgence spirituelle et récit audacieux. Cette combinaison appelle chaque personne à une réponse engagée dans le Royaume de Dieu.", title: "Une grande cause rencontre un grand engagement", description: ["Cette combinaison croit qu’un impact large se construit par les engagements personnels, une personne après l’autre. Elle est attachée à l’intégrité du message de l’Évangile, et la dimension prophétique vient éprouver le pragmatisme évangéliste.", "Elle reste ouverte à la dimension surnaturelle de l’annonce. Forte et convaincante dans le récit, elle n’hésite pas à inviter à une réponse et à une implication.", "Elle peut être attirante tout en restant directe et confrontante. Sa motivation est de voir grandir l’implication dans le Royaume de Dieu." ] },
  E_S: { snapshot: "L’évangéliste pastoral attire par le soin et l’appartenance. Avec chaleur et intelligence émotionnelle, cette combinaison conduit vers une communauté aimante et adorante.", title: "Je prends soin, afin que tu puisses t’engager en profondeur", description: ["Cette combinaison veut aimer, faire grandir et intégrer les personnes dans une communauté façonnée par la Bonne Nouvelle. Sa forte intelligence émotionnelle favorise une adhésion personnelle profonde.", "Naturellement relationnelle, elle prend soin des personnes et les conduit vers un lieu d’appartenance. Le soin et l’accompagnement servent un engagement réel dans une communauté qui adore Dieu.", "Sa motivation est de cultiver une relation personnelle afin de conduire avec amour et maturité." ] },
  E_T: { snapshot: "L’évangéliste doctoral communique avec clarté et conviction. Par la logique et le récit, cette combinaison conduit à des réponses réfléchies et durables.", title: "La compréhension ouvre le chemin de la réponse", description: ["Cette combinaison sait présenter une argumentation logique qui favorise l’implication dans un mouvement et l’adhésion à son message. Son appui doctoral lui donne une bonne compréhension des idées et de la culture contemporaine.", "Elle s’exprime avec précision et persuasion, et conduit vers des engagements qui ont du sens. Elle ne contourne ni les problèmes intellectuels ni les doutes que les personnes peuvent rencontrer.", "Sa motivation est qu’une réponse personnelle à Dieu est essentielle et qu’une compréhension réelle permet une implication porteuse de sens." ] },
  S_A: { snapshot: "Le pastoral apostolique bâtit des communautés qui aiment et vivent en mission. Cette combinaison forme des personnes mûres, capables d’étendre le Royaume par des relations crédibles.", title: "Je vais parce qu’ils ont besoin d’être aimés", description: ["Cette combinaison comprend la nécessité d’étendre le Royaume, tout en étant convaincue que cela doit servir la maturité, la croissance et l’intégrité du peuple de Dieu. Elle forme et accompagne les personnes dans la communauté afin qu’elles deviennent à leur tour des ambassadrices crédibles du Christ.", "Elle reconnaît que des disciples qui grandissent dans l’amour et l’intégrité s’engagent naturellement au-delà de leur groupe. Toute activité de la communauté de foi doit avoir une portée au-delà de l’organisation locale.", "Elle porte un sens fort de l’unité et sait faire avancer l’organisation sans créer de division. Sa motivation est de voir une communauté aimante devenir un mouvement contagieux au service de l’épanouissement humain." ] },
  S_P: { snapshot: "Le pastoral prophétique associe une compassion profonde à un appel à la sainteté. Cette combinaison conduit vers la fidélité, l’adoration et la justice.", title: "Parce que j’aime les personnes, je les aime avec l’amour de Dieu", description: ["Cette combinaison croit que la vocation profonde de la communauté se trouve dans le cheminement, l’adoration et la fidélité. Elle appelle à une sainteté sociale plutôt qu’exclusivement individuelle.", "Elle perçoit finement les motivations humaines et croit que les personnes trouvent leur sens dans la relation à Dieu vécue en communauté. Elle associe justice, sainteté et miséricorde.", "Elle accorde une grande place au rôle de la communauté dans l’écoute et l’expérience de Dieu. La prière, l’adoration et les dons au service de tout le corps sont essentiels. Sa motivation est d’aimer les personnes et de les conduire vers une expérience plus profonde de Dieu et de sa cause." ] },
  S_E: { snapshot: "Le pastoral évangéliste attire vers une communauté aimante et animée par l’Esprit. Par le soin et le lien, cette combinaison invite à l’appartenance et à un Évangile vécu ensemble.", title: "Au bon endroit pour recevoir le bon soin", description: ["Cette combinaison s’engage pour que la personne trouve une appartenance qui lui permette ensuite d’aimer et de prendre soin des autres. Elle croit qu’une communauté ajustée est en elle-même une bonne nouvelle et cherche à créer une organisation accueillante, dynamique et bienveillante.", "Dotée d’une forte intelligence relationnelle, elle s’implique personnellement et invite avec amour à trouver sa place dans la communauté. Elle considère qu’une communauté qui vit l’Évangile en offre l’une des meilleures interprétations.", "Sa motivation est d’attirer les personnes dans des relations aimantes, convaincue que Jésus se fait connaître à travers la communauté." ] },
  S_T: { snapshot: "Le pastoral doctoral fait grandir les personnes par la sagesse et la vérité. Avec profondeur relationnelle, cette combinaison crée des lieux où apprendre conduit à la croissance et à l’unité intérieure.", title: "J’explique clairement parce que je prends soin en profondeur", description: ["Cette combinaison voit le monde à travers les relations et la communauté, et croit que connaissance et compréhension se développent pleinement avec les autres. Elle prend soin avec sagesse et intelligence.", "Orientée vers les personnes, elle apporte une compréhension psychologique et spirituelle, prend le temps de discerner les motivations et parle au cœur par la compréhension. Elle crée des environnements où apprendre et grandir sont valorisés.", "Elle s’intéresse moins à l’information seule qu’à la sagesse et aux relations. Sa motivation est de faire grandir des personnes saines grâce à une vie éclairée et sage." ] },
  T_A: { snapshot: "Le doctoral apostolique relie les idées qui transforment les paradigmes à la mission. Cette combinaison étend la vérité au-delà du contexte local et équipe pour ouvrir de nouveaux chemins avec sagesse.", title: "Nous allons parce qu’il est nécessaire de savoir", description: ["Cette combinaison étend son influence par des idées dont la portée dépasse la communauté locale. Théologienne de terrain et formatrice, elle croit qu’une foi informée doit soutenir tous les aspects du ministère et de la mission.", "Principalement doctorale, elle considère que la connaissance de Dieu et du Christ doit orienter notre compréhension des intentions et des expressions plus larges de l’Église. Elle sait travailler des idées capables de transformer un système et même le monde.", "Elle comprend les paradigmes et la manière dont notre pensée façonne notre action. Elle associe philosophie, formation et engagement. La cause devient pour elle un moyen de transmettre au monde des idées porteuses de fécondité." ] },
  T_P: { snapshot: "Le doctoral prophétique clarifie les vérités complexes et appelle à les vivre. Cette combinaison relie théologie, conviction et action fidèle.", title: "Croire avec assurance et répondre avec intention", description: ["Cette combinaison possède une compréhension large du monde et de ses défis. La sensibilité doctorale saisit les idées essentielles, tandis que l’appui prophétique rejoint les motivations profondes qui favorisent leur adoption.", "Elle met en lumière les affirmations centrales de la foi chrétienne et explique comment elles façonnent l’identité, l’appel et l’action. Sa compréhension de la vérité est dynamique et accompagnée d’une urgence à répondre à ses implications.", "Sa motivation est d’accomplir son appel dans la communauté en développant une compréhension structurée de la manière dont les réalités sont appelées à fonctionner." ] },
  T_E: { snapshot: "Le doctoral évangéliste communique des idées qui rejoignent les personnes. Cette combinaison rend la vérité accessible par le récit et la formation, afin de favoriser une croissance durable.", title: "Je comprends, donc je communique", description: ["Cette combinaison invite à une meilleure compréhension de soi et du monde. Naturellement formatrice, elle utilise des méthodes et des outils simples et accessibles pour accompagner et former.", "Elle s’engage pour des idées qui rejoignent les préoccupations personnelles. Sa communication sait rester accessible tout en gardant profondeur et force d’attraction.", "La compréhension des idées propre à la sensibilité doctorale devient plus convaincante grâce à la force narrative évangéliste. Pour cette combinaison, comprendre est une dimension essentielle de tout engagement durable." ] },
  T_S: { snapshot: "Le doctoral pastoral fait grandir la compréhension dans la communauté. Cette combinaison conduit vers la sagesse, l’unité intérieure et la transformation par un apprentissage relationnel.", title: "Je comprends afin de pouvoir aider les autres", description: ["Cette combinaison croit que la vérité doit être intégrée à la vie pour permettre aux personnes de devenir mûres et de contribuer à la société. Elle accorde une grande valeur à la sagesse, tout en considérant qu’elle se développe dans des relations qui fortifient la communauté.", "Elle interprète la vérité à travers la relation, la communauté et la croissance. Elle croit que la connaissance se découvre ensemble et que le Christ présent dans les autres enrichit la compréhension. Une communauté qui vit la vérité devient un témoignage puissant.", "Portée par le désir de cultiver l’intelligence et la compréhension, elle crée des contextes dynamiques et relationnels où l’apprentissage transforme. Sa motivation est d’aider les personnes à trouver sens et compréhension dans des relations porteuses." ] },
};

export function getFiveQCombinationTranslation(dominant: ApestCode, secondary: ApestCode) {
  return FIVEQ_COMBINATION_TRANSLATIONS[`${dominant}_${secondary}`] ?? null;
}
