import { APEST_CODES, type ApestCode } from "./config.ts";

export type ApestReportProfile = {
  keywords: string[];
  overview: string[];
  characteristics: string[];
  contribution: { title: string; description: string };
  functions: Array<{ title: string; description: string }>;
  blindSpots: Array<{ title: string; description: string }>;
  imbalance: {
    title: string;
    individual: { description: string; signs: string[] };
    community: { description: string; consequences: string[] };
    rebalancing: Array<{ code: ApestCode; contribution: string }>;
  };
  growthPractices: string[];
};

export type ApestCombination = {
  dominant: ApestCode;
  secondary: ApestCode;
  name: string;
  headline: string;
  summary: string;
  description: string[];
  contributions: string[];
  tensions: string[];
  growthQuestions: string[];
};

export const APEST_REPORT_PROFILES: Record<ApestCode, ApestReportProfile> = {
  A: {
    keywords: ["Vision", "Initiative", "Mission", "Innovation", "Stratégie", "Multiplication", "Audace", "Mobilisation", "Adaptation", "Développement"],
    overview: [
      "Ta sensibilité apostolique te rend attentive à ce qui pourrait naître, évoluer ou franchir une nouvelle frontière. Tu repères volontiers les possibilités, les systèmes à faire progresser et les personnes à mobiliser autour d’une vision.",
      "Lorsqu’elle mûrit, cette sensibilité ne cherche pas seulement à lancer davantage de projets. Elle apprend à discerner ce qui sert réellement la mission, à construire avec d’autres et à transmettre un élan qui peut continuer sans dépendre d’une seule personne.",
    ],
    characteristics: ["Regard tourné vers l’avenir", "Goût des commencements", "Pensée stratégique", "Capacité à relier les personnes et les ressources", "Aisance dans les contextes nouveaux", "Désir de voir la mission se multiplier"],
    contribution: {
      title: "Ouvrir des chemins praticables",
      description: "Tu peux aider une communauté à voir plus loin que ses habitudes, à donner une forme concrète à une intuition et à transformer une vision en mouvement partagé.",
    },
    functions: [
      { title: "Donner une direction", description: "Formuler une vision compréhensible et relier les décisions quotidiennes à une mission plus large." },
      { title: "Initier avec discernement", description: "Faire émerger de nouvelles œuvres, pratiques ou équipes lorsque le contexte l’appelle." },
      { title: "Équiper et déléguer", description: "Identifier des personnes, leur confier une vraie responsabilité et leur permettre de devenir autonomes." },
      { title: "Préserver l’essentiel", description: "Veiller à ce que l’innovation reste fidèle au caractère de Jésus et au service du corps." },
    ],
    blindSpots: [
      { title: "La vision peut devenir pression", description: "Ce qui te paraît évident ou urgent peut demander davantage de temps, d’écoute et d’explication pour les autres." },
      { title: "Le nouveau peut éclipser le suivi", description: "L’attrait d’un commencement peut détourner ton attention des engagements, des détails ou des personnes déjà confiées." },
      { title: "Les personnes ne sont pas des ressources", description: "Une mission saine ne mobilise pas seulement des compétences. Elle respecte les rythmes, les limites et la dignité de chacun." },
      { title: "L’audace a besoin de relecture", description: "Ton intuition gagne en justesse lorsqu’elle accepte la contradiction, la prière commune et l’évaluation des fruits." },
    ],
    imbalance: {
      title: "Quand l’élan devient pression",
      individual: {
        description: "Ta capacité à ouvrir des chemins peut se déséquilibrer lorsque l’urgence prend toute la place. Tu risques alors de confondre mouvement et fécondité, ou d’attendre des autres qu’ils avancent au rythme de ta vision.",
        signs: ["Tu lances plus vite que tu n’accompagnes.", "Tu supportes difficilement les rythmes plus lents.", "Tu regardes d’abord ce qu’une personne peut apporter au projet."],
      },
      community: {
        description: "Une communauté dominée par ce seul réflexe peut vivre dans une succession de projets, sans temps suffisant pour s’enraciner, relire ses pratiques ou prendre soin de ceux qui portent la mission.",
        consequences: ["Fatigue liée aux changements permanents", "Instabilité des priorités et des équipes", "Dépendance à la vision d’une seule personne"],
      },
      rebalancing: [
        { code: "P", contribution: "La sensibilité prophétique éprouve les motivations et garde la vision fidèle à l’essentiel." },
        { code: "E", contribution: "La sensibilité évangéliste rend la vision accessible et maintient l’ouverture aux personnes nouvelles." },
        { code: "S", contribution: "La sensibilité pastorale protège les rythmes, les relations et la dignité des personnes." },
        { code: "T", contribution: "La sensibilité doctorale clarifie les fondements et transforme l’expérience en apprentissage transmissible." },
      ],
    },
    growthPractices: ["Choisir moins de projets et mieux les accompagner", "Demander un retour avant de fixer une direction", "Construire une relève dès le début d’une initiative"],
  },
  P: {
    keywords: ["Discernement", "Vérité", "Écoute", "Justice", "Courage", "Fidélité", "Prière", "Clarté", "Réforme", "Espérance"],
    overview: [
      "Ta sensibilité prophétique te rend attentive à la présence de Dieu, à la cohérence entre les convictions et les actes, ainsi qu’aux réalités que d’autres peuvent ignorer. Tu perçois volontiers les écarts, les injustices et les appels au changement.",
      "Dans sa maturité, cette sensibilité associe vérité et amour. Elle ne cherche pas à avoir raison contre les autres, mais à aider une personne ou une communauté à retrouver une fidélité vivante, une parole juste et une espérance concrète.",
    ],
    characteristics: ["Écoute spirituelle", "Sens aigu de la cohérence", "Attention aux injustices", "Courage pour nommer les tensions", "Imagination pour un autre possible", "Besoin de vérité vécue"],
    contribution: {
      title: "Rappeler ce qui compte vraiment",
      description: "Tu peux aider le corps à entendre une question difficile, à reconnaître un décalage et à revenir au cœur de Dieu sans perdre de vue sa grâce.",
    },
    functions: [
      { title: "Discerner", description: "Prendre le temps d’écouter, de prier et de tester ce qui semble important avant de parler." },
      { title: "Nommer avec courage", description: "Mettre des mots clairs sur une réalité évitée, sans humilier ni réduire les personnes à leurs erreurs." },
      { title: "Éveiller la conscience", description: "Aider une communauté à relier sa foi, ses pratiques et son attention aux plus vulnérables." },
      { title: "Ouvrir une voie de retour", description: "Associer toute interpellation à une possibilité de repentance, de restauration et d’espérance." },
    ],
    blindSpots: [
      { title: "L’intensité peut fermer l’écoute", description: "Une conviction forte peut être reçue comme un verdict si le ton, le moment et la relation ne sont pas discernés." },
      { title: "Le discernement reste communautaire", description: "Une perception personnelle a besoin d’être éprouvée avec les Écritures et des personnes mûres." },
      { title: "La lucidité peut devenir découragement", description: "Voir ce qui ne va pas ne doit pas faire oublier ce que Dieu transforme déjà, parfois lentement." },
      { title: "La distance peut devenir isolement", description: "Se retirer de toute relation imparfaite prive ta voix du contexte d’amour qui lui donne sa fécondité." },
    ],
    imbalance: {
      title: "Quand la conviction devient rupture",
      individual: {
        description: "Ta lucidité peut se déséquilibrer lorsqu’elle n’est plus accompagnée de patience et d’écoute. Une conviction juste peut alors devenir un verdict, et le désir de fidélité une raison de prendre distance avec toute personne imparfaite.",
        signs: ["Tu interprètes facilement le désaccord comme un manque de fidélité.", "Tu nommes le problème avant d’avoir écouté l’histoire.", "Tu te sens seul à percevoir la gravité d’une situation."],
      },
      community: {
        description: "Si cette dynamique structure tout un groupe, la parole peut devenir anxiogène. Les personnes apprennent à se protéger, les désaccords se polarisent et la critique prend plus de place que le chemin de restauration.",
        consequences: ["Climat de crainte ou de soupçon", "Polarisation autour des désaccords", "Découragement face à une exigence sans chemin praticable"],
      },
      rebalancing: [
        { code: "A", contribution: "La sensibilité apostolique transforme l’interpellation en réponse concrète et responsable." },
        { code: "E", contribution: "La sensibilité évangéliste rend l’appel audible comme une invitation portée par l’espérance." },
        { code: "S", contribution: "La sensibilité pastorale maintient la relation et accompagne le changement dans la durée." },
        { code: "T", contribution: "La sensibilité doctorale replace une perception dans son contexte et aide à éprouver son interprétation." },
      ],
    },
    growthPractices: ["Formuler une invitation avec chaque interpellation", "Faire relire le fond et la forme d’un message sensible", "Nommer aussi les signes de grâce déjà présents"],
  },
  E: {
    keywords: ["Invitation", "Communication", "Relation", "Espérance", "Rassemblement", "Hospitalité", "Élan", "Témoignage", "Clarté", "Connexion"],
    overview: [
      "Ta sensibilité évangéliste te rend attentive aux personnes, aux histoires et aux occasions de créer un pont. Tu sais souvent rendre un message vivant, inviter sans jargon et faire sentir à quelqu’un qu’il a réellement une place.",
      "Dans sa maturité, cette sensibilité ne s’arrête pas à une première réponse. Elle transforme l’enthousiasme en accompagnement, relie l’annonce à la vie quotidienne et aide d’autres croyants à devenir eux-mêmes des témoins simples et crédibles.",
    ],
    characteristics: ["Facilité à créer du lien", "Communication accessible", "Énergie relationnelle", "Attention aux personnes éloignées", "Talent pour inviter et rassembler", "Goût des histoires qui donnent envie d’agir"],
    contribution: {
      title: "Rendre la Bonne Nouvelle proche",
      description: "Tu peux aider une communauté à parler une langue compréhensible, à accueillir les personnes nouvelles et à retrouver la joie de partager Jésus avec simplicité.",
    },
    functions: [
      { title: "Créer des ponts", description: "Relier des personnes, des cultures ou des milieux qui se comprennent peu et ouvrir un espace de confiance." },
      { title: "Communiquer clairement", description: "Présenter l’Évangile de manière fidèle, concrète et accessible au contexte de la personne." },
      { title: "Inviter à un pas", description: "Aider chacun à identifier une réponse possible, sans pression ni manipulation." },
      { title: "Former des témoins", description: "Donner à d’autres des mots, une posture et une confiance pour partager leur foi dans la vie ordinaire." },
    ],
    blindSpots: [
      { title: "Le nombre ne mesure pas la transformation", description: "Une réponse immédiate ne dit pas encore ce qui s’enracine dans la durée." },
      { title: "La nouveauté peut disperser", description: "Les nouvelles rencontres sont stimulantes, mais les relations profondes demandent présence et constance." },
      { title: "L’enthousiasme doit laisser une liberté", description: "La force d’une invitation peut devenir pression si elle ne respecte pas le rythme et les questions de l’autre." },
      { title: "La simplicité n’exclut pas la profondeur", description: "Un message accessible reste appelé à conduire vers la formation, la communauté et une foi qui mûrit." },
    ],
    imbalance: {
      title: "Quand l’invitation devient recherche de réponse",
      individual: {
        description: "Ton désir de rejoindre les personnes peut se déséquilibrer lorsque la réponse visible devient plus importante que leur liberté et leur maturation. La nouveauté relationnelle risque alors de remplacer la profondeur.",
        signs: ["Tu recherches rapidement une décision ou un signe d’adhésion.", "Tu te disperses entre de nombreuses nouvelles relations.", "Tu perds de l’énergie lorsque l’accompagnement devient lent ou discret."],
      },
      community: {
        description: "Une communauté portée presque exclusivement par cette dynamique peut attirer sans intégrer. Elle donne beaucoup de valeur au premier pas, mais moins aux racines, à la formation et aux relations qui rendent la foi durable.",
        consequences: ["Engagements nombreux mais peu accompagnés", "Rotation rapide des personnes nouvelles", "Confusion entre visibilité, croissance et transformation"],
      },
      rebalancing: [
        { code: "A", contribution: "La sensibilité apostolique construit les parcours et les structures qui prolongent le premier élan." },
        { code: "P", contribution: "La sensibilité prophétique protège la vérité du message et la cohérence de la réponse." },
        { code: "S", contribution: "La sensibilité pastorale transforme la rencontre en relation fidèle et en appartenance." },
        { code: "T", contribution: "La sensibilité doctorale aide la personne à comprendre, approfondir et transmettre ce qu’elle découvre." },
      ],
    },
    growthPractices: ["Accompagner une personne au-delà de sa première réponse", "Écouter son histoire avant de partager la tienne", "Former une autre personne à témoigner avec ses propres mots"],
  },
  S: {
    keywords: ["Présence", "Écoute", "Soin", "Hospitalité", "Protection", "Communauté", "Patience", "Paix", "Accompagnement", "Fidélité"],
    overview: [
      "Ta sensibilité pastorale te rend attentive aux personnes, à leurs besoins visibles ou silencieux et à la qualité des relations. Tu remarques qui reste en retrait, qui traverse une difficulté et ce qui peut rendre un groupe plus sûr et plus accueillant.",
      "Dans sa maturité, cette sensibilité prend soin sans rendre dépendant. Elle accompagne vers la responsabilité, protège sans fermer le groupe et crée un environnement où la vérité, la guérison et la croissance peuvent avancer ensemble.",
    ],
    characteristics: ["Présence stable", "Écoute des besoins", "Mémoire des histoires personnelles", "Sens de l’hospitalité", "Recherche de relations saines", "Patience dans l’accompagnement"],
    contribution: {
      title: "Créer un lieu où l’on peut grandir",
      description: "Tu peux aider une communauté à devenir plus humaine, plus attentive et plus sûre, afin que les personnes soient connues, accompagnées et encouragées vers la maturité.",
    },
    functions: [
      { title: "Accueillir la personne entière", description: "Prendre en compte les dimensions spirituelles, relationnelles et émotionnelles d’une situation." },
      { title: "Accompagner dans la durée", description: "Rester présent au fil des étapes, sans confondre fidélité et prise en charge totale." },
      { title: "Protéger avec sagesse", description: "Poser des limites, traiter les dynamiques nuisibles et veiller aux personnes vulnérables." },
      { title: "Former à prendre soin", description: "Transmettre une culture d’écoute et d’accompagnement qui ne repose pas sur une seule personne." },
    ],
    blindSpots: [
      { title: "Prendre soin n’est pas tout porter", description: "L’empathie a besoin de limites pour rester disponible, libre et durable." },
      { title: "La paix n’est pas l’absence de conflit", description: "Éviter une conversation difficile peut prolonger une blessure ou empêcher une relation de mûrir." },
      { title: "Le groupe doit rester ouvert", description: "Une forte cohésion peut devenir un cercle fermé si l’accueil de nouvelles personnes n’est plus intentionnel." },
      { title: "Le confort n’est pas toujours la croissance", description: "Accompagner signifie parfois encourager un pas exigeant, une responsabilité ou un changement nécessaire." },
    ],
    imbalance: {
      title: "Quand le soin devient surprotection",
      individual: {
        description: "Ta disponibilité peut se déséquilibrer lorsque tu te sens responsable de la paix, des émotions ou du parcours de chacun. Pour éviter la souffrance, tu risques de porter à la place des autres ou de retarder une conversation nécessaire.",
        signs: ["Tu dis oui alors que tes limites sont déjà dépassées.", "Tu évites le conflit pour préserver une harmonie apparente.", "Tu protèges une personne d’un pas qu’elle pourrait apprendre à faire."],
      },
      community: {
        description: "Lorsqu’un groupe privilégie toujours la sécurité et le confort, il peut se refermer sur ses liens existants. Les conflits restent souterrains, la mission ralentit et quelques personnes finissent par porter presque tout le soin.",
        consequences: ["Épuisement des personnes qui accompagnent", "Résistance aux changements nécessaires", "Dépendance relationnelle et difficulté à accueillir de nouveaux venus"],
      },
      rebalancing: [
        { code: "A", contribution: "La sensibilité apostolique rappelle la mission et encourage chacun à prendre une responsabilité." },
        { code: "P", contribution: "La sensibilité prophétique nomme avec courage ce que l’harmonie apparente ne doit pas cacher." },
        { code: "E", contribution: "La sensibilité évangéliste garde le cercle ouvert et invite de nouvelles personnes à entrer." },
        { code: "T", contribution: "La sensibilité doctorale clarifie les limites, les étapes et les apprentissages de l’accompagnement." },
      ],
    },
    growthPractices: ["Poser une limite claire avant l’épuisement", "Aider sans faire à la place de l’autre", "Associer l’accueil à une invitation à grandir"],
  },
  T: {
    keywords: ["Compréhension", "Écriture", "Clarté", "Transmission", "Sagesse", "Formation", "Curiosité", "Pédagogie", "Application", "Profondeur"],
    overview: [
      "Ta sensibilité doctorale te rend attentive au sens, à la cohérence et à la transmission. Tu aimes explorer une question, relier les idées et trouver une manière de rendre accessible ce qui semblait complexe.",
      "Dans sa maturité, cette sensibilité ne cherche pas seulement à accumuler des connaissances. Elle transforme la vérité en sagesse vécue, s’adapte aux personnes qui apprennent et construit des chemins qui les rendent capables de comprendre puis de transmettre à leur tour.",
    ],
    characteristics: ["Curiosité intellectuelle", "Recherche de cohérence", "Capacité de synthèse", "Goût de la pédagogie", "Attention aux fondements", "Désir de relier connaissance et pratique"],
    contribution: {
      title: "Transformer la connaissance en chemin",
      description: "Tu peux aider une communauté à approfondir sa foi, à nommer clairement ce qu’elle croit et à mettre cette compréhension au service d’une vie transformée.",
    },
    functions: [
      { title: "Approfondir avec fidélité", description: "Étudier les Écritures et les questions importantes avec rigueur, contexte et humilité." },
      { title: "Rendre clair", description: "Organiser une idée complexe et choisir les mots, exemples ou formats qui la rendent accessible." },
      { title: "Former pour la pratique", description: "Relier l’apprentissage à des choix, des gestes et des habitudes qui façonnent la vie." },
      { title: "Équiper des transmetteurs", description: "Aider d’autres personnes à comprendre, expliquer et adapter ce qu’elles ont reçu." },
    ],
    blindSpots: [
      { title: "Être exact ne suffit pas", description: "La vérité est mieux reçue lorsqu’elle s’accompagne d’écoute, d’empathie et d’une attention au contexte." },
      { title: "La question peut retarder l’action", description: "Approfondir est précieux, mais certaines situations demandent de décider avec une compréhension encore incomplète." },
      { title: "La maturité dépasse la connaissance", description: "La transformation spirituelle se reconnaît aussi dans l’amour, l’obéissance, le service et les fruits relationnels." },
      { title: "L’auditoire détermine la pédagogie", description: "Une explication brillante peut rester inaccessible si elle ne part pas de ce que la personne comprend déjà." },
    ],
    imbalance: {
      title: "Quand la compréhension devient immobilité",
      individual: {
        description: "Ta recherche de clarté peut se déséquilibrer lorsque tu attends de tout comprendre avant d’agir. Le souci d’exactitude risque alors de prendre le pas sur l’écoute, l’expérimentation et l’obéissance dans l’incertitude.",
        signs: ["Tu retardes une décision en attendant une certitude complète.", "Tu corriges une formulation avant d’avoir entendu l’intention.", "Tu utilises l’analyse pour éviter le risque ou la vulnérabilité."],
      },
      community: {
        description: "Une communauté gouvernée par cette seule dynamique peut devenir très informée mais peu mobile. La connaissance crée une hiérarchie implicite, l’expérimentation paraît suspecte et les personnes moins à l’aise avec les mots se sentent en retrait.",
        consequences: ["Paralysie par l’analyse", "Distance entre enseignement et pratique", "Dévalorisation involontaire des contributions moins académiques"],
      },
      rebalancing: [
        { code: "A", contribution: "La sensibilité apostolique invite à tester, apprendre en chemin et transformer une idée en pratique." },
        { code: "P", contribution: "La sensibilité prophétique relie le discernement à une réponse concrète et courageuse." },
        { code: "E", contribution: "La sensibilité évangéliste rend la vérité accessible, vivante et tournée vers une personne réelle." },
        { code: "S", contribution: "La sensibilité pastorale adapte la transmission au rythme, à l’histoire et aux besoins de chacun." },
      ],
    },
    growthPractices: ["Demander ce que l’autre a réellement compris", "Associer chaque enseignement à une mise en pratique", "Transmettre un sujet à quelqu’un qui pourra ensuite l’enseigner"],
  },
};

const combinations = [
  {
    dominant: "A", secondary: "P", name: "Le pionnier inspiré", headline: "Ouvrir une voie fidèle à ce que Dieu met en lumière.",
    summary: "Ton élan apostolique imagine le mouvement. Ta sensibilité prophétique lui donne une conscience aiguë du pourquoi, de la fidélité et de l’urgence.",
    description: ["Tu peux discerner une direction puis chercher rapidement la forme qui lui permettra d’exister. Cette combinaison associe vision, conviction et capacité à mobiliser autour d’une cause.", "Ta fécondité grandit lorsque l’appel au changement devient une invitation partagée, relue en communauté et traduite en étapes praticables."],
    contributions: ["Relier réforme et stratégie", "Donner une forme concrète à une conviction", "Mobiliser autour d’une cause qui dépasse les intérêts personnels"],
    tensions: ["Transformer une conviction en certitude incontestable", "Demander aux autres d’avancer avant qu’ils aient compris", "Confondre urgence spirituelle et précipitation"],
    growthQuestions: ["Qui peut éprouver avec toi ce que tu discernes ?", "Quelle première étape respecte à la fois la vision et les personnes ?", "Comment inviter sans imposer ?"],
  },
  {
    dominant: "A", secondary: "E", name: "Le mobilisateur missionnel", headline: "Faire naître un mouvement auquel chacun peut prendre part.",
    summary: "Ton regard apostolique voit où aller. Ta sensibilité évangéliste sait raconter cette direction et inviter des personnes à la rejoindre.",
    description: ["Tu peux transformer une vision en récit mobilisateur, créer un réseau et donner envie de prendre un risque pour une mission qui a du sens.", "La profondeur de cette combinaison apparaît lorsque le recrutement devient équipement, et lorsque l’élan initial débouche sur une communauté durable."],
    contributions: ["Communiquer une vision avec énergie", "Rassembler rapidement des personnes diverses", "Créer une culture de mission et d’invitation"],
    tensions: ["Mesurer le progrès au nombre de personnes mobilisées", "Multiplier les lancements sans construire le suivi", "Laisser l’enthousiasme masquer les questions de fond"],
    growthQuestions: ["Comment accompagner les personnes après leur premier engagement ?", "Qui peux-tu équiper plutôt que simplement mobiliser ?", "Quel rythme rendra le mouvement durable ?"],
  },
  {
    dominant: "A", secondary: "S", name: "Le bâtisseur de communautés", headline: "Conduire vers l’avenir sans perdre les personnes en chemin.",
    summary: "Ton impulsion apostolique ouvre de nouveaux territoires. Ta sensibilité pastorale veille à la qualité des relations et à la croissance de ceux qui avancent avec toi.",
    description: ["Tu peux créer des aventures collectives où la mission et l’appartenance se renforcent mutuellement. Tu aides les personnes à trouver leur place dans une vision plus large.", "Cette combinaison mûrit lorsque le soin ne ralentit pas toute évolution et lorsque la vision intègre dès le départ les limites, les histoires et la formation des personnes."],
    contributions: ["Humaniser une vision ambitieuse", "Former des équipes dans l’action", "Bâtir une culture de confiance tournée vers la mission"],
    tensions: ["Porter personnellement le bien-être de toute l’équipe", "Éviter un changement nécessaire pour préserver l’harmonie", "Créer une dépendance affective autour du leader"],
    growthQuestions: ["Comment partager le soin avec d’autres ?", "Quelle conversation difficile protégerait réellement l’équipe ?", "La mission peut-elle continuer sans toi ?"],
  },
  {
    dominant: "A", secondary: "T", name: "L’architecte pédagogue", headline: "Ouvrir un chemin, puis aider les autres à le comprendre.",
    summary: "Ton élan apostolique donne une direction. Ta sensibilité doctorale clarifie les fondements, structure la pensée et rend la vision transmissible.",
    description: ["Tu peux concevoir une nouvelle approche puis expliquer la logique qui la rend cohérente. Les idées ne sont pas une fin pour toi, elles servent une mission et deviennent des outils d’action.", "Cette combinaison est particulièrement féconde lorsqu’elle unit expérimentation, relecture et formation. Elle permet à d’autres de comprendre assez profondément pour adapter et transmettre à leur tour."],
    contributions: ["Clarifier le sens d’une innovation", "Construire des modèles reproductibles", "Former des personnes capables d’agir avec discernement"],
    tensions: ["Concevoir un système trop complexe", "Privilégier la cohérence du modèle sur l’expérience réelle", "Accumuler les idées sans choisir une mise en œuvre"],
    growthQuestions: ["Que doivent comprendre les autres pour s’approprier la vision ?", "Quel prototype simple peux-tu tester ?", "Qui peux-tu former pour adapter ce modèle ailleurs ?"],
  },
  {
    dominant: "P", secondary: "A", name: "Le réformateur en mouvement", headline: "Entendre l’appel, puis organiser une réponse concrète.",
    summary: "Ta sensibilité prophétique commence par le pourquoi et la fidélité. Ton appui apostolique cherche comment transformer cette conviction en initiative durable.",
    description: ["Tu peux porter une cause avec une implication personnelle forte, puis construire une stratégie qui permet à d’autres de s’engager.", "Ta maturité consiste à tenir ensemble écoute de Dieu, compréhension du contexte et coopération. La cause reste plus grande que ton propre plan."],
    contributions: ["Passer de l’interpellation à l’action", "Créer une stratégie au service d’une cause juste", "Garder une initiative alignée avec sa raison d’être"],
    tensions: ["Réduire toute la mission à une cause unique", "Forcer l’adhésion au nom de l’obéissance", "Négliger les rythmes humains au profit du résultat"],
    growthQuestions: ["Ta stratégie reste-t-elle ouverte à la correction ?", "Qui manque autour de la table ?", "Comment l’espérance apparaît-elle dans ton appel au changement ?"],
  },
  {
    dominant: "P", secondary: "E", name: "La voix qui rassemble", headline: "Dire la vérité d’une manière qui ouvre une réponse.",
    summary: "Ta sensibilité prophétique apporte conviction et discernement. Ta sensibilité évangéliste crée un pont relationnel et rend l’appel accessible.",
    description: ["Tu peux porter une parole exigeante sans renoncer à la chaleur, raconter ce qui est en jeu et inviter chacun à prendre une part active au changement.", "Cette combinaison grandit lorsque l’émotion, l’éloquence et l’intuition sont relues, et lorsque la réponse attendue respecte la liberté des personnes."],
    contributions: ["Communiquer une conviction avec humanité", "Rendre une cause compréhensible et proche", "Mobiliser des personnes qui se sentaient éloignées"],
    tensions: ["Utiliser l’intensité pour obtenir une réponse", "Confondre persuasion et transformation", "Parler avant d’avoir suffisamment écouté"],
    growthQuestions: ["Quelle part de ton message doit être écoutée avant d’être dite ?", "Comment laisser une vraie liberté de réponse ?", "Qui pourra accompagner la suite ?"],
  },
  {
    dominant: "P", secondary: "S", name: "Le gardien compatissant", headline: "Chercher la justice sans cesser de prendre soin.",
    summary: "Ta sensibilité prophétique discerne les écarts et les injustices. Ta sensibilité pastorale reste proche des personnes touchées par ces réalités.",
    description: ["Tu peux aider une communauté à devenir à la fois plus sainte, plus miséricordieuse et plus attentive aux personnes vulnérables.", "Cette combinaison est forte lorsqu’elle refuse aussi bien la vérité sans amour que le soin sans transformation. Elle construit des espaces où l’on peut être interpellé sans être abandonné."],
    contributions: ["Relier justice et proximité", "Accompagner les personnes dans un changement profond", "Faire de la communauté un signe de fidélité et de miséricorde"],
    tensions: ["Porter la souffrance collective jusqu’à l’épuisement", "Créer un groupe uni contre un adversaire", "Éviter la nuance parce que la cause semble urgente"],
    growthQuestions: ["Comment prendre soin de toi au contact de la souffrance ?", "Ton message ouvre-t-il une restauration ?", "Comment la communauté peut-elle porter cette cause ensemble ?"],
  },
  {
    dominant: "P", secondary: "T", name: "L’interprète engagé", headline: "Comprendre la vérité pour appeler à la vivre.",
    summary: "Ta sensibilité prophétique donne une urgence et une direction. Ta sensibilité doctorale approfondit, organise et explique les convictions qui soutiennent cet appel.",
    description: ["Tu peux relier une lecture solide des Écritures à une question concrète de fidélité, puis montrer pourquoi cette question concerne la vie de la communauté.", "Ta parole gagne en force lorsqu’elle ne se limite pas à démontrer. Elle écoute les objections, distingue l’essentiel du secondaire et propose un chemin praticable."],
    contributions: ["Éclairer les enjeux spirituels d’une situation", "Relier doctrine, éthique et pratique", "Former une conscience capable de discerner"],
    tensions: ["Transformer une interprétation en idéologie", "Surcharger les autres d’arguments", "Sous-estimer les dimensions relationnelles et politiques du changement"],
    growthQuestions: ["Qu’est-ce qui est essentiel dans ce que tu veux transmettre ?", "Comment cette vérité devient-elle une pratique ?", "Qui peut te faire entendre une autre lecture ?"],
  },
  {
    dominant: "E", secondary: "A", name: "Le catalyseur de mission", headline: "Rassembler les personnes, puis donner une structure à leur élan.",
    summary: "Ta sensibilité évangéliste crée l’adhésion et le lien. Ton appui apostolique transforme cette énergie relationnelle en mouvement organisé.",
    description: ["Tu peux communiquer une vision avec enthousiasme, recruter des personnes et construire les cadres qui leur permettent de contribuer efficacement.", "Cette combinaison mûrit lorsque la croissance ne devient pas une fin en soi, et lorsque les systèmes restent au service de personnes qui apprennent, se forment et prennent des responsabilités."],
    contributions: ["Créer un élan collectif", "Donner une place concrète aux nouveaux venus", "Structurer un réseau ou une initiative en croissance"],
    tensions: ["Aller plus vite que la formation des personnes", "Confondre visibilité et fécondité", "Créer une organisation centrée sur ton énergie"],
    growthQuestions: ["Que deviennent les personnes une fois mobilisées ?", "Quel système sert réellement leur croissance ?", "Qui peut porter la vision sans reproduire ton style ?"],
  },
  {
    dominant: "E", secondary: "P", name: "Le témoin de conviction", headline: "Inviter avec chaleur, appeler avec clarté.",
    summary: "Ta sensibilité évangéliste ouvre la relation. Ta sensibilité prophétique garde le message exigeant, cohérent et orienté vers une réponse réelle.",
    description: ["Tu peux raconter la Bonne Nouvelle de manière personnelle tout en invitant à une décision qui engage la vie, la justice et la fidélité.", "Ta fécondité augmente lorsque la confrontation reste enracinée dans l’amour et lorsque la réponse visible laisse place à un accompagnement patient."],
    contributions: ["Porter un témoignage clair et incarné", "Inviter à une réponse qui dépasse l’émotion", "Relier l’annonce de l’Évangile à une vie cohérente"],
    tensions: ["Chercher une décision immédiate", "Utiliser la culpabilité pour provoquer une réaction", "Négliger les questions qui demandent du temps"],
    growthQuestions: ["Comment respecter le rythme de la personne ?", "Que signifie accompagner sa réponse dans la durée ?", "Ton message associe-t-il vérité et espérance ?"],
  },
  {
    dominant: "E", secondary: "S", name: "L’hôte missionnel", headline: "Faire de l’accueil un chemin vers l’appartenance.",
    summary: "Ta sensibilité évangéliste invite et rassemble. Ta sensibilité pastorale transforme la première rencontre en relation, en soin et en communauté.",
    description: ["Tu peux créer un environnement où une personne nouvelle se sent vue, écoutée et progressivement intégrée à une communauté vivante.", "Cette combinaison grandit lorsqu’elle ne dépend pas de ta seule présence. L’hospitalité devient alors une culture partagée qui conduit vers la maturité, et pas seulement vers le confort."],
    contributions: ["Créer une première expérience accueillante", "Relier les personnes à une communauté", "Accompagner les nouveaux liens vers la profondeur"],
    tensions: ["Se sentir responsable de l’intégration de chacun", "Éviter les sujets difficiles pour préserver la chaleur", "Construire l’appartenance autour d’une personnalité"],
    growthQuestions: ["Comment partager l’hospitalité avec toute l’équipe ?", "Quel prochain pas aide la personne à grandir ?", "La communauté reste-t-elle ouverte à ceux qui sont différents ?"],
  },
  {
    dominant: "E", secondary: "T", name: "Le passeur de sens", headline: "Rendre la vérité accessible pour permettre une réponse durable.",
    summary: "Ta sensibilité évangéliste comprend les personnes et sait les inviter. Ta sensibilité doctorale prend leurs questions au sérieux et donne de la profondeur au message.",
    description: ["Tu peux raconter, expliquer et dialoguer sans opposer simplicité et intelligence. Tu aides une personne à comprendre ce qu’elle choisit et pourquoi cela compte.", "Cette combinaison est particulièrement utile là où les doutes, les références culturelles ou le besoin de cohérence demandent une parole patiente et structurée."],
    contributions: ["Expliquer la foi dans une langue accessible", "Accueillir les questions sans perdre la clarté", "Créer des outils de découverte et de formation"],
    tensions: ["Transformer toute conversation en démonstration", "Privilégier l’argument au vécu de la personne", "Attendre une compréhension parfaite avant d’inviter à un pas"],
    growthQuestions: ["Quelle question réelle la personne est-elle en train de poser ?", "Quel exemple rendrait cette idée concrète ?", "Comment relier compréhension, expérience et communauté ?"],
  },
  {
    dominant: "S", secondary: "A", name: "Le berger missionnel", headline: "Faire grandir des personnes qui deviennent elles-mêmes porteuses de mission.",
    summary: "Ta sensibilité pastorale commence par la relation et la maturité. Ton appui apostolique ouvre la communauté vers l’extérieur et vers la multiplication.",
    description: ["Tu peux former des personnes dans un cadre de confiance, puis les encourager à servir au-delà de leur cercle habituel et à prendre des responsabilités.", "Cette combinaison mûrit lorsqu’elle ne protège pas la communauté de tout risque, mais l’équipe pour avancer avec amour, unité et courage."],
    contributions: ["Discipliner dans la durée", "Développer des leaders à partir de la relation", "Construire une communauté aimante et tournée vers l’extérieur"],
    tensions: ["Retarder l’envoi par peur de perdre la relation", "Porter le développement des autres à leur place", "Confondre unité et absence de désaccord"],
    growthQuestions: ["Qui peux-tu envoyer avec confiance ?", "Quelle responsabilité fera grandir cette personne ?", "Comment préserver la relation sans retenir ?"],
  },
  {
    dominant: "S", secondary: "P", name: "Le compagnon de vérité", headline: "Aimer assez pour écouter, et assez pour appeler à grandir.",
    summary: "Ta sensibilité pastorale crée la sécurité relationnelle. Ta sensibilité prophétique refuse que le soin se réduise au confort ou à l’évitement.",
    description: ["Tu peux accompagner une personne avec compassion tout en l’aidant à reconnaître ce qui demande vérité, repentance ou changement.", "Cette combinaison est précieuse pour une communauté qui veut unir miséricorde, justice, prière et responsabilité sans opposer les personnes aux principes."],
    contributions: ["Créer un espace sûr pour la vérité", "Relier guérison et responsabilité", "Aider une communauté à écouter Dieu ensemble"],
    tensions: ["Prendre personnellement la réaction de l’autre", "Utiliser la proximité pour renforcer une conviction", "Protéger une personne des conséquences nécessaires"],
    growthQuestions: ["La relation permet-elle une parole vraiment libre ?", "Comment distinguer compassion et surprotection ?", "Quelle espérance accompagne ton interpellation ?"],
  },
  {
    dominant: "S", secondary: "E", name: "Le créateur d’appartenance", headline: "Prendre soin de la personne et lui ouvrir une place dans le corps.",
    summary: "Ta sensibilité pastorale recherche une relation profonde. Ta sensibilité évangéliste l’aide à accueillir, inviter et élargir continuellement le cercle.",
    description: ["Tu peux transformer une communauté en signe visible de la Bonne Nouvelle, où l’accueil ne reste pas une intention mais devient une expérience relationnelle.", "Cette combinaison grandit lorsque l’appartenance conduit à la participation et lorsque la profondeur des relations ne ferme jamais la porte aux nouvelles personnes."],
    contributions: ["Repérer et accueillir les personnes en marge", "Créer des parcours d’intégration humains", "Faire de la communauté un témoignage crédible"],
    tensions: ["Chercher à être indispensable à la relation", "Préserver un noyau confortable", "Confondre accueil et absence d’exigence"],
    growthQuestions: ["Qui reste encore à la périphérie ?", "Comment passer de l’accueil à la participation ?", "Que faut-il déléguer pour que l’appartenance ne dépende pas de toi ?"],
  },
  {
    dominant: "S", secondary: "T", name: "Le mentor de sagesse", headline: "Comprendre avec la personne pour l’aider à devenir plus libre.",
    summary: "Ta sensibilité pastorale écoute les histoires et les besoins. Ta sensibilité doctorale apporte clarté, profondeur et chemins d’apprentissage.",
    description: ["Tu peux enseigner à partir de la relation, adapter ton accompagnement et relier la vérité à la situation concrète de la personne.", "Cette combinaison porte du fruit lorsque la connaissance ne crée pas une dépendance au mentor, mais développe le discernement et l’autonomie de celui qui apprend."],
    contributions: ["Créer des environnements d’apprentissage sûrs", "Relier vérité, émotions et pratique", "Accompagner une formation personnalisée"],
    tensions: ["Donner trop de réponses", "Analyser la personne au lieu de l’écouter", "Maintenir une relation d’aide qui devrait évoluer"],
    growthQuestions: ["Que peut découvrir la personne par elle-même ?", "Comment mesurer une transformation vécue ?", "Quand faut-il passer de l’accompagnement à l’envoi ?"],
  },
  {
    dominant: "T", secondary: "A", name: "Le penseur bâtisseur", headline: "Approfondir une idée jusqu’à ce qu’elle transforme la mission.",
    summary: "Ta sensibilité doctorale part de la compréhension. Ton appui apostolique élargit la portée de cette compréhension et la traduit en modèle, en outil ou en mouvement.",
    description: ["Tu peux repérer une idée structurante, en explorer les conséquences puis l’appliquer au-delà d’un contexte local. La pensée devient une architecture pour l’action.", "Cette combinaison mûrit lorsqu’elle teste ses modèles dans la réalité, apprend des personnes concernées et accepte de simplifier pour rendre la transmission possible."],
    contributions: ["Développer des cadres de pensée utiles", "Relier fondements et stratégie", "Former des personnes capables d’adapter une approche"],
    tensions: ["Tomber amoureux du modèle", "Étendre une idée avant de l’avoir éprouvée", "Sous-estimer la complexité humaine du changement"],
    growthQuestions: ["Quelle expérience réelle confirme ton intuition ?", "Que peux-tu simplifier sans trahir l’essentiel ?", "Comment les utilisateurs du modèle participent-ils à sa conception ?"],
  },
  {
    dominant: "T", secondary: "P", name: "Le théologien du réel", headline: "Nommer ce qui est vrai, puis montrer ce que cela change.",
    summary: "Ta sensibilité doctorale établit les fondements. Ta sensibilité prophétique met en lumière leurs implications pour la fidélité, la justice et l’action.",
    description: ["Tu peux rendre une conviction intelligible, montrer où elle rencontre la vie et appeler à une réponse cohérente sans séparer la doctrine de la pratique.", "Cette combinaison grandit lorsqu’elle accueille la complexité, distingue conviction et préférence, et laisse la vérité conduire vers l’humilité plutôt que vers la supériorité."],
    contributions: ["Relier théologie et enjeux contemporains", "Former une pensée chrétienne cohérente", "Appeler à vivre ce qui est compris"],
    tensions: ["Confondre rigueur et rigidité", "Employer la connaissance comme position d’autorité", "Réduire une situation humaine à une question d’idées"],
    growthQuestions: ["Quel fruit concret cette vérité devrait-elle produire ?", "Que peux-tu encore apprendre des personnes concernées ?", "Comment enseigner avec courage et douceur ?"],
  },
  {
    dominant: "T", secondary: "E", name: "Le pédagogue missionnel", headline: "Comprendre profondément pour communiquer simplement.",
    summary: "Ta sensibilité doctorale cherche la clarté et la formation. Ta sensibilité évangéliste rend le contenu vivant, accessible et orienté vers une réponse personnelle.",
    description: ["Tu peux transformer un sujet dense en récit, en parcours ou en outil qui rejoint les questions réelles d’un public et lui donne envie d’aller plus loin.", "Cette combinaison est féconde lorsqu’elle refuse autant le simplisme que la surcharge, et lorsqu’elle mesure la réussite à ce que les personnes comprennent, vivent et transmettent."],
    contributions: ["Concevoir des formations accessibles", "Raconter les idées sans les appauvrir", "Aider chacun à relier compréhension et engagement"],
    tensions: ["Chercher l’approbation du public", "Simplifier au point de perdre la nuance", "Multiplier les contenus sans accompagner leur appropriation"],
    growthQuestions: ["Que doit retenir et pratiquer ton auditoire ?", "Comment vérifier ce qui a réellement été compris ?", "Qui peut reprendre cet enseignement avec ses propres mots ?"],
  },
  {
    dominant: "T", secondary: "S", name: "Le formateur attentif", headline: "Transmettre une vérité qui prend racine dans la relation.",
    summary: "Ta sensibilité doctorale cherche la compréhension et la sagesse. Ta sensibilité pastorale adapte le rythme, le langage et l’accompagnement à la personne.",
    description: ["Tu peux créer des espaces où l’on apprend ensemble, où les questions sont accueillies et où la connaissance devient une ressource pour la maturité et la vie communautaire.", "Cette combinaison grandit lorsqu’elle ne protège pas l’apprenant de toute difficulté, mais l’aide à devenir responsable de son propre chemin et capable de transmettre."],
    contributions: ["Adapter l’enseignement aux personnes", "Relier apprentissage et vie communautaire", "Former avec patience et profondeur"],
    tensions: ["Éviter une exigence nécessaire pour ne pas décourager", "Confondre accompagnement et disponibilité sans limite", "Rester dans l’explication au lieu de laisser expérimenter"],
    growthQuestions: ["Quel défi fera réellement grandir cette personne ?", "Comment passer de l’écoute à la mise en pratique ?", "Quand peux-tu lui confier la transmission ?"],
  },
] as const satisfies readonly ApestCombination[];

export const APEST_COMBINATIONS: Record<string, ApestCombination> = Object.fromEntries(
  combinations.map((combination) => [`${combination.dominant}_${combination.secondary}`, combination]),
);

export function getApestCombination(dominant: ApestCode, secondary: ApestCode) {
  return APEST_COMBINATIONS[`${dominant}_${secondary}`] ?? null;
}

export const APEST_REPORT_SOURCE_NOTE = {
  internal: "Contenus Ministry School consolidés à partir des supports APEST transmis et déjà intégrés.",
  douglas: "Certains repères de reconnaissance et de multiplication sont adaptés de Douglas Witherup, Multipliers: Unlocking the Five Mindsets of Multiplication, chapitre 6, p. 79-91.",
  fiveQ: "Les passages identifiés comme tels proviennent de 5Q Central et sont publiés en traduction française avec l’autorisation communiquée par Ministry School. Le texte anglais original est conservé séparément. Les analyses communautaires et les pistes de complémentarité restent des contenus éditoriaux Ministry School.",
} as const;

export function validateApestCombinationCoverage() {
  return APEST_CODES.flatMap((dominant) => APEST_CODES
    .filter((secondary) => secondary !== dominant)
    .map((secondary) => `${dominant}_${secondary}`))
    .every((key) => Boolean(APEST_COMBINATIONS[key]));
}
