import type { SpeakingSession } from "./types";

export const C1_C2_SESSIONS: SpeakingSession[] = [
  // ==================== C1 – Advanced ====================
  {
    id: "c1-1-ethics-technological-progress",
    level: "C1",
    topicNumber: 1,
    titleEn: "The Ethics of Technological Progress",
    titleFa: "اخلاق پیشرفت فناوری",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی دانشگاهی یا مصاحبه تخصصی درباره اخلاق فناوری گوش کن. به نحوه بیان فرضیات، محدودیت‌ها و تناقض‌ها توجه کن.",
      audioTitleEn: "Progress Without Guardrails?",
      script: [
        { speaker: "Professor", textEn: "Technological progress is not inherently synonymous with societal advancement, even though public rhetoric frequently conflates the two." },
        { speaker: "Professor", textEn: "Too often, breakthroughs are deployed at scale before a coherent ethical framework is established, treating ethical considerations as an afterthought." },
        { speaker: "Professor", textEn: "Innovation inevitably raises questions of accountability and moral responsibility, particularly when algorithms shape access to justice, credit, or healthcare." },
        { speaker: "Professor", textEn: "That is not to suggest we should halt discovery; rather, the benefits must be weighed against potential unintended consequences and broader societal implications." },
      ],
    },
    shadowing: {
      instructionFa: "روی این ساختارها تمرکز کن:",
      sentences: [
        "Technological progress is not inherently synonymous with societal advancement.",
        "Ethical considerations should not be treated as an afterthought.",
        "Innovation inevitably raises questions of accountability.",
        "The benefits must be weighed against potential unintended consequences.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Inherent", meaningFa: "ذاتی" },
        { phrase: "Unintended consequences", meaningFa: "پیامدهای ناخواسته" },
        { phrase: "Ethical framework", meaningFa: "چارچوب اخلاقی" },
        { phrase: "Moral responsibility", meaningFa: "مسئولیت اخلاقی" },
        { phrase: "Societal implications", meaningFa: "پیامدهای اجتماعی" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 3,
      questions: [
        "Can technological progress be morally neutral?",
        "Should scientists be responsible for how their inventions are used?",
        "Can ethical restrictions hinder innovation?",
        "Who should determine acceptable technological boundaries?",
        "How should society balance progress and precaution?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Precision of argumentation",
        "Nuanced vocabulary",
        "Complex grammatical structures",
        "Qualification of claims",
        "Coherence and cohesion",
      ],
    },
    repetition: {
      instructionFa: "یک تحلیل چندجانبه ارائه بده؛ هم مزایای پیشرفت فناوری را بررسی کن و هم پیامدهای اخلاقی آن را.",
    },
  },
  {
    id: "c1-2-identity-globalized-world",
    level: "C1",
    topicNumber: 2,
    titleEn: "Identity in a Globalized World",
    titleFa: "هویت در دنیای جهانی‌شده",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی C1 درباره جهانی‌شدن، فرهنگ و هویت گوش کن.",
      audioTitleEn: "Belonging Across Borders",
      script: [
        { speaker: "Sociologist", textEn: "Globalization has blurred traditional cultural boundaries, transforming how communities define collective identity and preserve cultural heritage." },
        { speaker: "Sociologist", textEn: "Yet cultural identity is neither static nor entirely predetermined; it evolves continuously through dialogue, migration, and shared history." },
        { speaker: "Sociologist", textEn: "Today, individuals increasingly navigate multiple cultural influences, forging a layered sense of belonging that transcends a single geography." },
        { speaker: "Sociologist", textEn: "Nonetheless, cultural homogenization and pressure toward cultural assimilation remain legitimate concerns when dominant global media overshadow local traditions." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را تقلید کن:",
      sentences: [
        "Globalization has blurred traditional cultural boundaries.",
        "Cultural identity is neither static nor entirely predetermined.",
        "Individuals increasingly navigate multiple cultural influences.",
        "Cultural homogenization remains a legitimate concern.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Cultural homogenization", meaningFa: "یکسان‌سازی فرهنگی" },
        { phrase: "Cultural assimilation", meaningFa: "همگون‌سازی فرهنگی" },
        { phrase: "Collective identity", meaningFa: "هویت جمعی" },
        { phrase: "Cultural heritage", meaningFa: "میراث فرهنگی" },
        { phrase: "Sense of belonging", meaningFa: "احساس تعلق" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 3,
      questions: [
        "Does globalization threaten cultural identity?",
        "Can individuals belong to multiple cultures?",
        "Is preserving cultural traditions always desirable?",
        "How does migration reshape identity?",
        "Can cultural diversity strengthen societies?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Abstract reasoning",
        "Nuanced distinctions",
        "Idiomatic expressions",
        "Register",
        "انسجام استدلال‌های چندلایه",
      ],
    },
    repetition: {
      instructionFa: "یک دیدگاه تحلیلی درباره رابطه جهانی‌شدن و هویت فرهنگی ارائه بده و از مثال‌های تاریخی یا اجتماعی استفاده کن.",
    },
  },
  {
    id: "c1-3-psychology-decision-making",
    level: "C1",
    topicNumber: 3,
    titleEn: "The Psychology of Decision-Making",
    titleFa: "روان‌شناسی تصمیم‌گیری",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی تخصصی درباره روان‌شناسی شناختی و تصمیم‌گیری گوش کن.",
      audioTitleEn: "The Architecture of Human Judgment",
      script: [
        { speaker: "Cognitive Scientist", textEn: "Although we like to view ourselves as logical actors, human decision-making is often influenced by cognitive biases." },
        { speaker: "Cognitive Scientist", textEn: "Under time pressure, our brains rely on mental shortcuts known as heuristics, which are efficient yet prone to systematic errors." },
        { speaker: "Cognitive Scientist", textEn: "Rationality does not always govern our choices; emotional responses and distorted risk perception can easily override deliberate reasoning." },
        { speaker: "Cognitive Scientist", textEn: "Confirmation bias, in particular, leads us to seek validating evidence while dismissing contradictory facts. While awareness of these tendencies cannot eliminate them entirely, it may substantially improve judgment." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را تقلید کن:",
      sentences: [
        "Human decision-making is often influenced by cognitive biases.",
        "Rationality does not always govern our choices.",
        "Emotional responses can override deliberate reasoning.",
        "Awareness of these tendencies may improve judgment.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Cognitive bias", meaningFa: "سوگیری شناختی" },
        { phrase: "Heuristic", meaningFa: "راهکار ذهنی میانبر" },
        { phrase: "Deliberate reasoning", meaningFa: "استدلال آگاهانه" },
        { phrase: "Confirmation bias", meaningFa: "سوگیری تأییدی" },
        { phrase: "Risk perception", meaningFa: "ادراک ریسک" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 3,
      questions: [
        "Are humans fundamentally rational decision-makers?",
        "Why do people ignore evidence that contradicts their beliefs?",
        "How do emotions influence financial decisions?",
        "Can awareness eliminate cognitive biases?",
        "Should important decisions be made collectively?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Conceptual precision",
        "Explanation of mechanisms",
        "Cause-and-effect relationships",
        "Hypothetical reasoning",
        "Appropriate academic vocabulary",
      ],
    },
    repetition: {
      instructionFa: "یک تصمیم مهم را از منظر روان‌شناسی شناختی تحلیل کن و سوگیری‌های احتمالی دخیل در آن را توضیح بده.",
    },
  },
  {
    id: "c1-4-inequality-social-mobility",
    level: "C1",
    topicNumber: 4,
    titleEn: "Inequality and Social Mobility",
    titleFa: "نابرابری و تحرک اجتماعی",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی C1 درباره نابرابری اقتصادی و تحرک اجتماعی گوش کن.",
      audioTitleEn: "Opportunity, Structure, and Mobility",
      script: [
        { speaker: "Policy Scholar", textEn: "Social mobility is shaped by a complex interplay of factors, ranging from early childhood education to regional labor markets." },
        { speaker: "Policy Scholar", textEn: "Even where formal barriers are removed, structural inequalities and intergenerational disparities in socioeconomic status can perpetuate disadvantage." },
        { speaker: "Policy Scholar", textEn: "At the same time, equal opportunities do not necessarily produce equal outcomes, which complicates debates over wealth distribution." },
        { speaker: "Policy Scholar", textEn: "Because economic policies have far-reaching distributional effects, evaluating them requires balancing efficiency incentives with long-term social cohesion." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را تقلید کن:",
      sentences: [
        "Social mobility is shaped by a complex interplay of factors.",
        "Structural inequalities can perpetuate disadvantage.",
        "Equal opportunities do not necessarily produce equal outcomes.",
        "Economic policies have far-reaching distributional effects.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Social mobility", meaningFa: "تحرک اجتماعی" },
        { phrase: "Structural inequality", meaningFa: "نابرابری ساختاری" },
        { phrase: "Wealth distribution", meaningFa: "توزیع ثروت" },
        { phrase: "Intergenerational", meaningFa: "بین‌نسلی" },
        { phrase: "Socioeconomic status", meaningFa: "وضعیت اجتماعی-اقتصادی" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 3,
      questions: [
        "Is social mobility declining?",
        "Does hard work guarantee success?",
        "How does family background influence opportunities?",
        "Should governments redistribute wealth?",
        "Is economic inequality always harmful?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Academic register",
        "Evaluative language",
        "Argument structure",
        "Counterfactual reasoning",
        "دقت در تعمیم‌های اجتماعی",
      ],
    },
    repetition: {
      instructionFa: "یک تحلیل ساختاری از عوامل نابرابری ارائه بده و راهکارهای سیاستی را با مزایا و محدودیت‌هایشان مقایسه کن.",
    },
  },
  {
    id: "c1-5-future-education-human-potential",
    level: "C1",
    topicNumber: 5,
    titleEn: "The Future of Education and Human Potential",
    titleFa: "آینده آموزش و پتانسیل انسانی",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی C1 درباره علوم یادگیری، آموزش و آینده توانایی‌های انسانی گوش کن.",
      audioTitleEn: "Cultivating Intellectual Autonomy",
      script: [
        { speaker: "Learning Scientist", textEn: "In an era of abundant information, education should extend beyond the mere transmission of knowledge." },
        { speaker: "Learning Scientist", textEn: "Learners need opportunities to develop intellectual autonomy, metacognition, and resilience in the face of ambiguity." },
        { speaker: "Learning Scientist", textEn: "Evidence from cognitive development suggests that personalized instruction may improve learning outcomes when paired with collaborative inquiry." },
        { speaker: "Learning Scientist", textEn: "Accordingly, assessment systems should reflect the complexity of human development rather than rewarding rote recall alone." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را تقلید کن:",
      sentences: [
        "Education should extend beyond the mere transmission of knowledge.",
        "Learners need opportunities to develop intellectual autonomy.",
        "Personalized instruction may improve learning outcomes.",
        "Assessment systems should reflect the complexity of human development.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Intellectual autonomy", meaningFa: "استقلال فکری" },
        { phrase: "Metacognition", meaningFa: "فراشناخت" },
        { phrase: "Cognitive development", meaningFa: "رشد شناختی" },
        { phrase: "Personalized instruction", meaningFa: "آموزش شخصی‌سازی‌شده" },
        { phrase: "Learning outcomes", meaningFa: "نتایج یادگیری" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 3,
      questions: [
        "What should the ultimate purpose of education be?",
        "Does standardized testing accurately measure intelligence?",
        "Can personalized learning replace traditional classrooms?",
        "Should creativity be taught explicitly?",
        "How can education prepare people for uncertain futures?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Academic argumentation",
        "Nuanced evaluation",
        "Complex clause structures",
        "Collocations تخصصی",
        "Logical transitions",
      ],
    },
    repetition: {
      instructionFa: "یک سخنرانی تحلیلی درباره آینده آموزش ارائه بده و از یک مدل آموزشی پیشنهادی دفاع کن.",
    },
  },

  // ==================== C2 – Proficiency ====================
  {
    id: "c2-1-paradox-modern-freedom",
    level: "C2",
    topicNumber: 1,
    titleEn: "The Paradox of Modern Freedom",
    titleFa: "پارادوکس آزادی مدرن",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی فلسفی یا مناظره پیشرفته درباره آزادی، اختیار و محدودیت‌های فردی گوش کن. به این موارد توجه کن:",
      focusPoints: [
        "ظرافت معنایی",
        "Irony",
        "Implicit meaning",
        "Rhetorical questions",
        "تغییر موضع گوینده در جریان استدلال",
      ],
      audioTitleEn: "Are We Free, or Merely Curated?",
      script: [
        { speaker: "Philosopher", textEn: "We congratulate ourselves on living in an age of unprecedented liberty, yet freedom, paradoxically, can become a source of constraint." },
        { speaker: "Philosopher", textEn: "The illusion of unlimited choice may obscure the subtle algorithmic and cultural forces shaping our preferences before we even articulate them." },
        { speaker: "Philosopher", textEn: "Does self-determination truly consist in selecting from an endless catalog of desires we did not author? Surely not." },
        { speaker: "Philosopher", textEn: "Yet it would be equally reductive to dismiss individual autonomy as a myth; individual autonomy is not necessarily incompatible with social obligations." },
        { speaker: "Philosopher", textEn: "Ultimately, the existential question is not simply whether we are free, but in what sense—and under what conditions that freedom remains meaningful." },
      ],
    },
    shadowing: {
      instructionFa: "این جملات را با توجه به استرس، مکث و لحن تقلید کن:",
      sentences: [
        "Freedom, paradoxically, can become a source of constraint.",
        "The illusion of unlimited choice may obscure the forces shaping our preferences.",
        "Individual autonomy is not necessarily incompatible with social obligations.",
        "The question is not simply whether we are free, but in what sense.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Autonomy", meaningFa: "خودمختاری" },
        { phrase: "Paradox", meaningFa: "تناقض‌نما" },
        { phrase: "Self-determination", meaningFa: "تعیین سرنوشت توسط خود" },
        { phrase: "Constraint", meaningFa: "محدودیت" },
        { phrase: "Existential", meaningFa: "وجودی" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 4,
      questions: [
        "Can absolute freedom exist in a functioning society?",
        "Does having more choices necessarily make people happier?",
        "Are our preferences genuinely our own?",
        "Is individual freedom possible without social responsibility?",
        "Can people be free without being aware of the forces influencing them?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Semantic precision",
        "Rhetorical effectiveness",
        "Subtle distinctions",
        "Idiomatic flexibility",
        "Coherence at an abstract level",
        "استفاده از لحن مناسب برای بحث فلسفی",
      ],
    },
    repetition: {
      instructionFa: "یک موضع فلسفی انتخاب کن. ابتدا از آن دفاع کن، سپس همان مسئله را از زاویه مخالف تحلیل کن و در پایان به یک نتیجه‌گیری ظریف و غیرقطعی برس.",
    },
  },
  {
    id: "c2-2-truth-reality-knowledge",
    level: "C2",
    topicNumber: 2,
    titleEn: "Truth, Reality and the Construction of Knowledge",
    titleFa: "حقیقت، واقعیت و برساخت دانش",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی فلسفی یا علمی درباره حقیقت، معرفت‌شناسی و ماهیت دانش گوش کن.",
      audioTitleEn: "Between Certainty and Inquiry",
      script: [
        { speaker: "Epistemologist", textEn: "In epistemology, the distinction between truth and justified belief is far from trivial." },
        { speaker: "Epistemologist", textEn: "Our understanding of reality is inevitably mediated by perception, language, and conceptual models, which means pure objectivity remains an asymptotic ideal rather than a settled possession." },
        { speaker: "Epistemologist", textEn: "Even rigorous empirical evidence may be compelling without being conclusive, reminding us that epistemic certainty should be approached with caution." },
        { speaker: "Epistemologist", textEn: "Yet acknowledging subjectivity need not collapse into relativism; fallible knowledge, continuously tested against reality, remains our most reliable compass." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را با دقت لحن و مکث تقلید کن:",
      sentences: [
        "The distinction between truth and justified belief is far from trivial.",
        "Our understanding of reality is inevitably mediated by perception.",
        "Epistemic certainty should be approached with caution.",
        "Evidence may be compelling without being conclusive.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Epistemology", meaningFa: "معرفت‌شناسی" },
        { phrase: "Subjectivity", meaningFa: "ذهنیت" },
        { phrase: "Objectivity", meaningFa: "عینیت" },
        { phrase: "Justified belief", meaningFa: "باور موجه" },
        { phrase: "Empirical evidence", meaningFa: "شواهد تجربی" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 4,
      questions: [
        "Can humans ever know reality objectively?",
        "Is scientific knowledge fundamentally different from other forms of knowledge?",
        "Can something be true even if it cannot be proven?",
        "How should we distinguish knowledge from belief?",
        "Does uncertainty undermine the value of knowledge?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Epistemic hedging",
        "Philosophical precision",
        "Distinction between claims and evidence",
        "Qualification",
        "Conceptual consistency",
      ],
    },
    repetition: {
      instructionFa: "یک موضع معرفت‌شناختی ارائه بده، فرضیات آن را آشکار کن و با بررسی یک اعتراض جدی از آن دفاع کن.",
    },
  },
  {
    id: "c2-3-future-humanity-age-of-ai",
    level: "C2",
    topicNumber: 3,
    titleEn: "The Future of Humanity in an Age of Artificial Intelligence",
    titleFa: "آینده بشریت در عصر هوش مصنوعی",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک Debate یا سخنرانی تخصصی درباره آینده هوش مصنوعی، هوش عمومی مصنوعی و پیامدهای تمدنی آن گوش کن.",
      audioTitleEn: "Civilizational Stakes of Advanced AI",
      script: [
        { speaker: "Keynote", textEn: "The long-term implications of artificial intelligence remain profoundly uncertain, spanning from transformative scientific discovery to potential existential risk." },
        { speaker: "Keynote", textEn: "Even without invoking a sudden technological singularity, technological capabilities may outpace institutional adaptation by years or decades." },
        { speaker: "Keynote", textEn: "Meanwhile, the concentration of computational power in a handful of actors raises significant governance concerns, while the alignment problem forces us to ask whose values intelligent systems should embody." },
        { speaker: "Keynote", textEn: "Ultimately, humanity may need to redefine its relationship with intelligence itself—distinguishing what we can optimize from what makes human agency worth preserving." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را با دقت لحن و مکث تقلید کن:",
      sentences: [
        "The long-term implications of artificial intelligence remain profoundly uncertain.",
        "Technological capabilities may outpace institutional adaptation.",
        "The concentration of computational power raises significant governance concerns.",
        "Humanity may need to redefine its relationship with intelligence itself.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Existential risk", meaningFa: "خطر وجودی" },
        { phrase: "Technological singularity", meaningFa: "تکینگی فناوری" },
        { phrase: "Alignment problem", meaningFa: "مسئله همراستاسازی" },
        { phrase: "Institutional adaptation", meaningFa: "سازگاری نهادی" },
        { phrase: "Computational power", meaningFa: "قدرت محاسباتی" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 4,
      questions: [
        "Could artificial general intelligence fundamentally alter human civilization?",
        "Is AI alignment primarily a technical or philosophical problem?",
        "Should the development of powerful AI systems be restricted?",
        "Could humans lose meaningful control over increasingly autonomous systems?",
        "What should humanity prioritize when developing advanced AI?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Speculative reasoning",
        "Conditional structures",
        "Precision of technical terminology",
        "Argument qualification",
        "Distinguishing established facts from predictions",
      ],
    },
    repetition: {
      instructionFa: "یک سخنرانی آینده‌نگرانه ارائه بده. سه سناریوی متفاوت را بررسی کن و برای هرکدام احتمال‌ها، پیامدها و محدودیت‌های پیش‌بینی را توضیح بده.",
    },
  },
  {
    id: "c2-4-power-ideology-society",
    level: "C2",
    topicNumber: 4,
    titleEn: "Power, Ideology and the Nature of Society",
    titleFa: "قدرت، ایدئولوژی و ماهیت جامعه",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی دانشگاهی درباره قدرت، ایدئولوژی، ساختارهای اجتماعی و نهادهای سیاسی گوش کن.",
      audioTitleEn: "Consent, Structure, and Hegemony",
      script: [
        { speaker: "Political Theorist", textEn: "Power operates not merely through coercion but also through the shaping of social norms, everyday language, and unspoken assumptions." },
        { speaker: "Political Theorist", textEn: "Through cultural hegemony and a shared ideological framework, dominant narratives can influence what societies regard as legitimate and natural." },
        { speaker: "Political Theorist", textEn: "Institutions are both products and producers of social structures; their institutional legitimacy depends on continual consent rather than force alone." },
        { speaker: "Political Theorist", textEn: "Accordingly, the relationship between individual agency and structural forces remains contested—leaving open the question of how reform arises from within the very systems it critiques." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را با دقت لحن و مکث تقلید کن:",
      sentences: [
        "Power operates not merely through coercion but also through the shaping of social norms.",
        "Dominant narratives can influence what societies regard as legitimate.",
        "Institutions are both products and producers of social structures.",
        "The relationship between individual agency and structural forces remains contested.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Coercion", meaningFa: "اجبار" },
        { phrase: "Hegemony", meaningFa: "هژمونی" },
        { phrase: "Ideological framework", meaningFa: "چارچوب ایدئولوژیک" },
        { phrase: "Institutional legitimacy", meaningFa: "مشروعیت نهادی" },
        { phrase: "Social structures", meaningFa: "ساختارهای اجتماعی" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 4,
      questions: [
        "Is power primarily exercised through force or influence?",
        "How do social institutions shape individual behavior?",
        "Can societies ever become ideologically neutral?",
        "Does language influence the distribution of power?",
        "How can individuals challenge dominant narratives?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Abstract conceptualization",
        "Rhetorical sophistication",
        "Critical evaluation",
        "Precision of terminology",
        "Ability to synthesize opposing arguments",
      ],
    },
    repetition: {
      instructionFa: "یک پدیده اجتماعی را با استفاده از سه چارچوب تحلیلی متفاوت بررسی کن و در پایان محدودیت‌های هر چارچوب را بیان کن.",
    },
  },
  {
    id: "c2-5-art-meaning-human-experience",
    level: "C2",
    topicNumber: 5,
    titleEn: "Art, Meaning and Human Experience",
    titleFa: "هنر، معنا و تجربه انسانی",
    durationMinutes: 30,
    listening: {
      instructionFa: "یک سخنرانی یا گفت‌وگوی پیشرفته درباره زیبایی‌شناسی، هنر و تجربه انسانی گوش کن.",
      audioTitleEn: "The Living Meaning of Art",
      script: [
        { speaker: "Critic", textEn: "Art often derives its significance from the tension between form and interpretation, inviting the viewer into an active dialogue." },
        { speaker: "Critic", textEn: "In aesthetics, aesthetic value cannot always be reduced to measurable criteria or technical perfection alone." },
        { speaker: "Critic", textEn: "Once released into the world, the meaning of an artwork may transcend the artist's original intention, acquiring fresh resonance across historical epochs." },
        { speaker: "Critic", textEn: "Far from undermining artistic expression, ambiguity can be a source of artistic richness rather than a flaw—allowing each generation to recognize something of its own experience within the work." },
      ],
    },
    shadowing: {
      instructionFa: "جملات زیر را با دقت لحن و مکث تقلید کن:",
      sentences: [
        "Art often derives its significance from the tension between form and interpretation.",
        "Aesthetic value cannot always be reduced to measurable criteria.",
        "The meaning of an artwork may transcend the artist's original intention.",
        "Ambiguity can be a source of artistic richness rather than a flaw.",
      ],
    },
    vocabulary: {
      instructionFa: "این ۵ عبارت را یاد بگیر و با هرکدام یک جمله بساز:",
      items: [
        { phrase: "Aesthetics", meaningFa: "زیبایی‌شناسی" },
        { phrase: "Interpretation", meaningFa: "تفسیر" },
        { phrase: "Ambiguity", meaningFa: "ابهام" },
        { phrase: "Transcend", meaningFa: "فراتر رفتن" },
        { phrase: "Artistic expression", meaningFa: "بیان هنری" },
      ],
    },
    firstSpeaking: {
      instructionFa: "به این سؤال‌ها پاسخ بده:",
      minMinutes: 4,
      questions: [
        "Is artistic quality objective or subjective?",
        "Can art exist without an audience?",
        "Does an artist's intention determine the meaning of their work?",
        "Can AI-generated content be considered genuine art?",
        "Why do certain works of art remain meaningful across generations?",
      ],
    },
    feedback: {
      instructionFa: "بررسی:",
      checklistFa: [
        "Nuanced expression",
        "Metaphorical language",
        "Subtle distinctions",
        "Stylistic flexibility",
        "Ability to articulate abstract experiences",
      ],
    },
    repetition: {
      instructionFa: "یک اثر هنری، فیلم یا کتاب را انتخاب کن. ابتدا آن را توصیف کن، سپس معنای عمیق‌تر آن را تحلیل کن و در نهایت از تفسیر شخصی خود دفاع کن.",
    },
  },
];
