import type { ApestCode } from "./config";

export const APEST_QUESTIONNAIRE_VERSION = "5q-source-2026-12-09-v1";
export const APEST_QUESTIONNAIRE_ENABLED = process.env.APEST_QUESTIONNAIRE_ENABLED === "1";

export type ApestQuestionnaireAnswer = {
  id: number;
  order: 1 | 2;
  textEn: string;
  textFr: string;
  profile: ApestCode;
};

export type ApestQuestionnaireQuestion = {
  id: number;
  variable: string;
  number: number;
  promptEn: string;
  promptFr: string;
  answers: [ApestQuestionnaireAnswer, ApestQuestionnaireAnswer];
};

export type ApestQuestionnaireSection = {
  id: number;
  pageId: number;
  nameEn: string;
  nameFr: string;
  questions: ApestQuestionnaireQuestion[];
};

type AnswerSeed = [id: number, textEn: string, textFr: string, profile: ApestCode];
type QuestionSeed = [id: number, promptEn: string, promptFr: string, first: AnswerSeed, second: AnswerSeed];

function questions(start: number, seeds: QuestionSeed[]): ApestQuestionnaireQuestion[] {
  return seeds.map(([id, promptEn, promptFr, first, second], index) => ({
    id,
    variable: `q${start + index}`,
    number: start + index,
    promptEn,
    promptFr,
    answers: [first, second].map(([answerId, textEn, textFr, profile], answerIndex) => ({
      id: answerId,
      order: (answerIndex + 1) as 1 | 2,
      textEn,
      textFr,
      profile,
    })) as [ApestQuestionnaireAnswer, ApestQuestionnaireAnswer],
  }));
}
export const APEST_QUESTIONNAIRE: ApestQuestionnaireSection[] = [
  {
    id: 389,
    pageId: 1061,
    nameEn: "Vision & Strategy",
    nameFr: "Vision et stratégie",
    questions: questions(1, [
      [2675, "I desire to:", "J’aspire à :", [12181, "Create a culture of taking risks", "Créer une culture qui encourage la prise de risque", "A"], [12182, "Invite people into a community of faith", "Inviter des personnes à rejoindre une communauté de foi", "E"]],
      [2686, "I strive to:", "Je m’efforce de :", [12203, "Promote healthy relationships", "Favoriser des relations saines", "S"], [12204, "Think strategically about my community and what it does", "Réfléchir de manière stratégique à ma communauté et à son action", "A"]],
      [2687, "I seek to:", "Je cherche à :", [12205, "Create an environment of healing", "Créer un environnement propice à la guérison", "S"], [12206, "Pioneer in new places", "Ouvrir de nouvelles voies dans de nouveaux lieux", "A"]],
      [2688, "I feel called to:", "Je me sens appelé·e à :", [12207, "Expose idolatry and false worship in God's people", "Dénoncer l’idolâtrie et les faux cultes au sein du peuple de Dieu", "P"], [12208, "Champion the cause of my community passionately", "Défendre avec passion la cause de ma communauté", "E"]],
      [2689, "I value:", "J’accorde de l’importance à :", [12209, "Repairing broken relationships and living at peace with others", "Restaurer les relations brisées et vivre en paix avec les autres", "S"], [12210, "Being especially sensitive to God's voice", "Être particulièrement sensible à la voix de Dieu", "P"]],
      [2690, "I am moved to:", "Je suis poussé·e à :", [12211, "Call for righteousness in situations", "Appeler à la justice et à la droiture dans les situations", "P"], [12212, "Help the community embrace vulnerability and authenticity", "Aider la communauté à accueillir la vulnérabilité et l’authenticité", "S"]],
      [2691, "I am naturally:", "Je suis naturellement :", [12213, "Sensitive to the needs of others", "Sensible aux besoins des autres", "S"], [12214, "Entrepreneurial in spirit", "Animé·e d’un esprit d’entreprise", "A"]],
      [2692, "I am committed to:", "Je m’engage à :", [12215, "Articulate God's call to justice", "Exprimer l’appel de Dieu à la justice", "P"], [12216, "Understand the principles of God through the narrative of Scripture", "Comprendre les principes de Dieu à travers le récit biblique", "T"]],
      [2693, "I strongly desire to:", "Je désire profondément :", [12217, "Share the truth of Christ with others", "Partager la vérité du Christ avec les autres", "E"], [12218, "Operate as God's spokesperson", "Être un porte-parole de Dieu", "P"]],
      [2694, "I prefer to:", "Je préfère :", [12219, "Help others apply new understanding to life", "Aider les autres à mettre en pratique une compréhension nouvelle", "T"], [12220, "Encourage my community to commit to personal witness", "Encourager ma communauté à s’engager dans le témoignage personnel", "E"]],
    ]),
  },
  {
    id: 390,
    pageId: 1072,
    nameEn: "Relationships & Support",
    nameFr: "Relations et soutien",
    questions: questions(11, [
      [2695, "I feel led to:", "Je me sens conduit·e à :", [12221, "Encourage spiritual healing", "Favoriser la guérison spirituelle", "S"], [12222, "Encourage living wisely", "Encourager une manière de vivre empreinte de sagesse", "T"]],
      [2696, "I love to:", "J’aime :", [12223, "Celebrate the faith stories of others", "Célébrer les récits de foi des autres", "E"], [12224, "Attempt new things", "Essayer de nouvelles choses", "A"]],
      [2697, "I tend to:", "J’ai tendance à :", [12225, "Demonstrate a high level of patience with people", "Faire preuve d’une grande patience avec les personnes", "S"], [12226, "Develop ways for APEST to be expressed systematically", "Développer des moyens pour que l’APEST s’exprime de façon structurée", "A"]],
      [2698, "I am motivated to:", "Je suis motivé·e pour :", [12227, "Discern the consequences of not following God's ways", "Discerner les conséquences du refus de suivre les voies de Dieu", "P"], [12228, "Facilitate reconciliation between people", "Faciliter la réconciliation entre les personnes", "S"]],
      [2699, "I seek to:", "Je cherche à :", [12229, "Connect leaders to mission", "Relier les responsables à la mission", "A"], [12230, "Maintain high urgency in light of God's demands", "Maintenir un sentiment d’urgence face aux exigences de Dieu", "P"]],
      [2700, "I strive to:", "Je m’efforce de :", [12231, "Live a life that appeals to those outside of the Church", "Vivre d’une manière qui interpelle les personnes extérieures à l’Église", "E"], [12232, "Articulate a complete sense of purpose", "Formuler une vision claire et complète de la finalité", "A"]],
      [2704, "I feel called to:", "Je me sens appelé·e à :", [12239, "Act as a voice of warning in an organization", "Être une voix d’alerte au sein d’une organisation", "P"], [12240, "Help people better understand what the Bible says", "Aider les personnes à mieux comprendre ce que dit la Bible", "T"]],
      [2705, "I desire to:", "Je désire :", [12241, "Lead people toward spiritual maturity", "Conduire les personnes vers la maturité spirituelle", "S"], [12242, "Help Scripture come alive to people", "Aider les personnes à découvrir une Écriture vivante", "T"]],
      [2706, "I am motivated to:", "Je suis motivé·e pour :", [12243, "Call for justice in every situation", "Appeler à la justice dans chaque situation", "P"], [12244, "Help my community have fun", "Aider ma communauté à vivre des moments de joie", "S"]],
      [2707, "I naturally:", "Naturellement, je :", [12245, "Gain the trust of others", "Gagne la confiance des autres", "S"], [12246, "Teach in a way that facilitates understanding for everyone", "Enseigne d’une manière qui facilite la compréhension de chacun", "T"]],
    ]),
  },
  {
    id: 391,
    pageId: 1073,
    nameEn: "Values & Motivation",
    nameFr: "Valeurs et motivation",
    questions: questions(21, [
      [2708, "I am driven to:", "Je suis poussé·e à :", [12247, "Call for responsibility and accountability to God", "Appeler chacun à la responsabilité devant Dieu", "P"], [12248, "Help those outside the faith connect to God", "Aider les personnes éloignées de la foi à se rapprocher de Dieu", "E"]],
      [2709, "I seek to:", "Je cherche à :", [12249, "Reconcile spiritual relationships", "Réconcilier les relations spirituelles", "S"], [12250, "Demonstrate a high degree of empathy and compassion", "Faire preuve d’une grande empathie et de compassion", "S"]],
      [2710, "I find fulfillment when I:", "Je me sens pleinement accompli·e lorsque je :", [12251, "Cultivate a learning environment", "Cultive un environnement d’apprentissage", "T"], [12252, "Act as a starter of new things", "Suis à l’origine de nouvelles initiatives", "A"]],
      [2711, "I feel led to:", "Je me sens conduit·e à :", [12253, "Help people grow in their understanding of God", "Aider les personnes à grandir dans leur compréhension de Dieu", "T"], [12254, "Help people grow in personal holiness", "Aider les personnes à grandir dans la sainteté", "P"]],
      [2712, "I am motivated to:", "Je suis motivé·e pour :", [12255, "Implore others to faithfulness in God's cause above all else", "Exhorter les autres à rester fidèles à la cause de Dieu avant toute chose", "P"], [12256, "Implore others to sacrificial love and service to their community", "Exhorter les autres à aimer avec sacrifice et à servir leur communauté", "S"]],
      [2713, "I am inclined to:", "J’ai tendance à :", [12257, "Care about the future of those outside of the faith", "Me préoccuper de l’avenir des personnes éloignées de la foi", "E"], [12258, "Be willing to experiment and take risks", "Être disposé·e à expérimenter et à prendre des risques", "A"]],
      [2714, "I naturally:", "Naturellement, je :", [12259, "Share practical models of living with wisdom", "Partage des modèles concrets pour vivre avec sagesse", "T"], [12260, "Care deeply for others", "Prends profondément soin des autres", "S"]],
      [2715, "I feel called to:", "Je me sens appelé·e à :", [12261, "Structure the community to maximize everyone's giftedness", "Structurer la communauté afin de valoriser les dons de chacun", "A"], [12262, "Promote the idea of Godly rest in a busy life", "Promouvoir un repos inspiré par Dieu dans une vie chargée", "S"]],
      [2716, "I am committed to:", "Je m’engage à :", [12263, "Stand up for the poor, marginalized, and oppressed", "Défendre les personnes pauvres, marginalisées et opprimées", "P"], [12264, "Help people feel like family", "Aider les personnes à se sentir en famille", "S"]],
      [2717, "I desire to:", "Je désire :", [12265, "Help others find a new life in Christ", "Aider les autres à trouver une vie nouvelle en Christ", "E"], [12266, "Help others commit to Jesus", "Aider les autres à s’engager avec Jésus", "E"]],
    ]),
  },
  {
    id: 392,
    pageId: 1074,
    nameEn: "Communication & Development",
    nameFr: "Communication et développement",
    questions: questions(31, [
      [2718, "I am:", "Je suis :", [12267, "Committed to helping people find their way back to God", "Engagé·e à aider les personnes à retrouver le chemin vers Dieu", "E"], [12268, "Able to develop new ways of doing and thinking", "Capable de développer de nouvelles façons de faire et de penser", "A"]],
      [2719, "I feel called to:", "Je me sens appelé·e à :", [12269, "Empower people to actively contribute to the movement", "Donner aux personnes les moyens de contribuer activement au mouvement", "A"], [12270, "Communicate the message in a compelling and appealing way", "Communiquer le message de manière convaincante et attractive", "E"]],
      [2720, "I seek to:", "Je cherche à :", [12271, "Deepen the community's engagement with Scripture", "Approfondir l’engagement de la communauté avec les Écritures", "T"], [12272, "Call people to true worship of the one God", "Appeler les personnes à adorer véritablement le Dieu unique", "P"]],
      [2721, "I love to:", "J’aime :", [12273, "Connect God's principles in Scripture with human history", "Relier les principes de Dieu dans les Écritures à l’histoire humaine", "T"], [12274, "Activate people to justice in my community", "Mobiliser les personnes en faveur de la justice dans ma communauté", "P"]],
      [2722, "I endeavor to:", "Je m’applique à :", [12275, "Focus on sharing the story of Jesus", "Me concentrer sur le partage de l’histoire de Jésus", "E"], [12276, "Be sensitive to people's emotional and spiritual status", "Être sensible à l’état émotionnel et spirituel des personnes", "S"]],
      [2723, "I desire to:", "Je désire :", [12277, "Assist the community in the practice of listening to God", "Aider la communauté à apprendre à écouter Dieu", "P"], [12278, "Help people examine their life according to the Word of God", "Aider les personnes à examiner leur vie à la lumière de la Parole de Dieu", "T"]],
      [2724, "I find joy in:", "Je trouve de la joie à :", [12279, "Learning the wisdom and truth of God's Word", "Découvrir la sagesse et la vérité de la Parole de Dieu", "T"], [12280, "Sharing the community's core story with persuasion", "Partager avec conviction le récit fondateur de la communauté", "E"]],
      [2725, "I feel led to:", "Je me sens conduit·e à :", [12281, "Speak truth to those in power", "Dire la vérité aux personnes en position d’autorité", "P"], [12282, "Guard the essential DNA of the organization", "Préserver l’ADN essentiel de l’organisation", "A"]],
      [2726, "I aspire to:", "J’aspire à :", [12283, "Demonstrate awareness of how an organization functions strategically", "Comprendre le fonctionnement stratégique d’une organisation", "A"], [12284, "Organize the ideas of Scripture to make them clear", "Organiser les idées des Écritures pour les rendre claires", "T"]],
      [2727, "I am committed to:", "Je m’engage à :", [12285, "Communicate in a relevant way", "Communiquer d’une manière pertinente", "E"], [12286, "Make the complex easy to understand", "Rendre les sujets complexes faciles à comprendre", "T"]],
    ]),
  },
  {
    id: 393,
    pageId: 1075,
    nameEn: "Execution & Expansion",
    nameFr: "Exécution et expansion",
    questions: questions(41, [
      [2728, "I aim to:", "Mon objectif est de :", [12287, "Enlarge the mission, rather than maintain it", "Développer la mission plutôt que simplement la maintenir", "A"], [12288, "Transfer or communicate information in accessible ways", "Transmettre ou communiquer l’information de manière accessible", "T"]],
      [2729, "I am inclined to:", "J’ai tendance à :", [12289, "Come alongside others", "Marcher aux côtés des autres", "S"], [12290, "Release people to live out their calling", "Libérer les personnes afin qu’elles vivent leur appel", "A"]],
      [2730, "I am motivated to:", "Je suis motivé·e pour :", [12291, "Develop a mindset to multiply the organization in new places", "Développer une culture de multiplication de l’organisation dans de nouveaux lieux", "A"], [12292, "Inspire others to be more outwardly focused beyond the Church", "Inspirer les autres à se tourner davantage vers l’extérieur de l’Église", "E"]],
      [2731, "I have a deep desire to:", "Je désire profondément :", [12293, "Support and help others", "Soutenir et aider les autres", "S"], [12294, "Help people rally around the organization's message", "Aider les personnes à se rassembler autour du message de l’organisation", "E"]],
      [2732, "I seek to:", "Je cherche à :", [12295, "Always consider the needs of non-Christians", "Toujours prendre en compte les besoins des personnes non chrétiennes", "E"], [12296, "Steward opportunities to learn in community", "Cultiver les occasions d’apprendre en communauté", "T"]],
      [2733, "I strive to:", "Je m’efforce de :", [12297, "Achieve the mission through viral replication and reproduction", "Accomplir la mission par une multiplication et une reproduction organiques", "A"], [12298, "Question the normal way things are", "Remettre en question la manière habituelle de faire les choses", "P"]],
      [2734, "I desire to:", "Je désire :", [12299, "Enable people to think for themselves in the circumstances of life", "Permettre aux personnes de penser par elles-mêmes dans les situations de la vie", "T"], [12300, "Speak truth regardless of how others respond", "Dire la vérité, quelle que soit la réaction des autres", "P"]],
      [2735, "I naturally:", "Naturellement, je :", [12301, "See the Bible in terms of its effect on everything", "Considère la Bible à partir de son impact sur tous les domaines de la vie", "T"], [12302, "Draw others into the cause of the Gospel", "Entraîne les autres dans la cause de l’Évangile", "E"]],
      [2736, "I am compelled to:", "Je me sens poussé·e à :", [12303, "Critique long-standing methods and ideals when necessary", "Remettre en question, lorsque c’est nécessaire, des méthodes et des idéaux établis de longue date", "P"], [12304, "Multiply everything the Church does to meet the mission", "Multiplier tout ce que fait l’Église pour accomplir la mission", "A"]],
      [2737, "I feel called to:", "Je me sens appelé·e à :", [12305, "Equip others to share their faith", "Équiper les autres pour qu’ils partagent leur foi", "E"], [12306, "Help people form a biblical view of the world", "Aider les personnes à construire une vision biblique du monde", "T"]],
    ]),
  },
];

export const APEST_QUESTIONS = APEST_QUESTIONNAIRE.flatMap((section) => section.questions);

export function getApestQuestion(number: number) {
  return APEST_QUESTIONS.find((question) => question.number === number) ?? null;
}

export function findApestAnswer(questionNumber: number, answerId: number) {
  return getApestQuestion(questionNumber)?.answers.find((answer) => answer.id === answerId) ?? null;
}
