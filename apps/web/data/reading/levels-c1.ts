import type { ReadingSession } from "./types";

export const C1_READING_SESSIONS: ReadingSession[] = [
  // ==================== C1 – Advanced ====================
  {
    id: "c1-1-ethics-technological-progress",
    level: "C1",
    topicNumber: 1,
    titleEn: "The Ethics of Technological Progress",
    titleFa: "اخلاق پیشرفت فناوری",
    textTypeEn: "Philosophical Essay",
    textTypeFa: "جستار فلسفی",
    durationMinutes: 40,
    targetWordRangeFa: "۵۵۰ تا ۷۵۰ کلمه",
    passage: {
      titleEn: "Velocity Without Compass: Separating Technical Mastery From Moral Progress",
      subtitleEn: "Philosophical Essay • CEFR C1",
      paragraphs: [
        "For over two centuries, industrial societies have routinely conflated technological advancement with human flourishing. Because each wave of invention—from steam power and antibiotics to satellite communications and gene editing—expanded material capability, it became tempting to assume that greater power over nature automatically translates into a better society. Yet history offers an unsettling corrective: societies capable of splitting the atom and mapping the human genome have simultaneously engineered unprecedented weapons, ecological exhaustion, and pervasive surveillance. Recognizing the gap between technical sophistication and moral progress is therefore not a nostalgic rejection of science, but a prerequisite for surviving it.",
        "At the center of this confusion lies the myth of technological neutrality—the claim that tools are inert instruments whose moral character depends exclusively on the intentions of their users. While this view contains a kernel of truth, it conceals how design architectures actively shape human choices. A social platform optimized for outrage, an autonomous weapon system operating at sub-second speed, or a genetic screening protocol embedded in private insurance markets does not merely wait passively for ethical use; it encodes specific values, alters institutional incentives, and narrows the range of options available to ordinary citizens.",
        "Equally seductive is the doctrine of technological determinism, which portrays innovation as an autonomous force unfolding along an inevitable trajectory. When executives and policymakers warn that 'if we do not build this immediately, someone else will,' they quietly convert a deliberate political choice into a law of nature. Under such framing, ethical deliberation is recast as timid obstructionism rather than prudent stewardship. Yet societies routinely choose not to deploy capabilities they possess—banning chemical weapons, restricting human cloning, and enforcing rigorous clinical trials—precisely because technical feasibility has never constituted a sufficient reason for implementation.",
        "The difficulty is compounded by the scale and opacity of unintended repercussions. Unlike earlier mechanical tools whose failures were localized and reversible, contemporary biotechnologies, geoengineering proposals, and frontier AI systems can generate cascading consequences across continents and generations. Classical utilitarian calculations struggle when probabilities are deeply uncertain and potential harms are irreversible. In such domains, philosophers increasingly invoke the precautionary principle alongside virtue-based ethics, arguing that societies bear a moral imperative to anticipate systemic vulnerabilities before deployment rather than attempting to retrofit safeguards after damage has already occurred.",
        "Critics often object that placing ethical boundaries on research risks delaying life-saving breakthroughs—a concern that deserves serious weight rather than facile dismissal. Slowing a medical innovation that could cure a rare childhood disease carries its own ethical cost. Nevertheless, this objection demonstrates why ethics cannot be reduced to a binary choice between reckless acceleration and blanket prohibition. What modern societies require is a robust normative framework capable of distinguishing reversible experimentation from irreversible societal gambles, backed by democratic oversight and transparent ethical accountability.",
        "Ultimately, technological progress supplies humanity with immense leverage, yet leverage is indifferent to direction. Historical retrospect confirms that periods of rapid invention—from the printing press to industrial electrification—only yielded durable social trust once communities built corresponding legal norms, safety codes, and public institutions to channel raw capability toward shared welfare. Whether a given discovery deepens human dignity or erodes it depends on the collective wisdom that governs its creation and distribution. True advancement demands that our capacity for moral reflection mature at least as rapidly as our capacity for invention; without that equilibrium, we risk confusing mere acceleration with genuine civilization.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار فلسفی، به سؤالات زیر پاسخ بده و سه فرضیه درباره دیدگاه احتمالی نویسنده بنویس:",
      questions: [
        "Is technological progress always beneficial?",
        "Can scientific discoveries be ethically neutral?",
        "Should innovation be limited by moral considerations?",
      ],
      predictionPromptFa: "۵ کلمه کلیدی یا ۳ فرضیه کوتاه درباره دیدگاه احتمالی نویسنده بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله C1 درباره اخلاق پیشرفت فناوری را بخوان؛ از ترجمه تک‌تک جملات خودداری کن.",
      focusPointsFa: [
        "Thesis اصلی (تز محوری) را پیدا کن.",
        "ساختار کلی استدلال و توالی پاراگراف‌ها را تشخیص بده.",
        "موضع نویسنده نسبت به فناوری و محدودیت‌های اخلاقی را مشخص کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر پاسخ بده و سپس برای هر ۶ پاراگراف نقش آن را (Background / Claim / Evidence / Counterargument / Conclusion) مشخص کن.",
      questions: [
        {
          id: "q1",
          questionEn: "What distinction does the author draw between technological and moral progress?",
          sampleAnswerEn: "Technological progress expands material capability and leverage, whereas moral progress concerns human dignity, collective wisdom, and responsible governance—and the two do not automatically advance together.",
          evidenceQuoteEn: "Recognizing the gap between technical sophistication and moral progress is therefore not a nostalgic rejection of science, but a prerequisite for surviving it.",
        },
        {
          id: "q2",
          questionEn: "What assumptions underpin the argument?",
          sampleAnswerEn: "That technologies embed values in their design, that innovation trajectories are political choices rather than inevitable laws of nature, and that democratic societies can govern feasibility ethically.",
          evidenceQuoteEn: "it encodes specific values, alters institutional incentives... they quietly convert a deliberate political choice into a law of nature.",
        },
        {
          id: "q3",
          questionEn: "How does the author address unintended consequences?",
          sampleAnswerEn: "By noting that modern technologies create global, irreversible cascading risks that defeat simple utilitarian math, requiring precautionary anticipation before deployment.",
          evidenceQuoteEn: "contemporary biotechnologies, geoengineering proposals, and frontier AI systems can generate cascading consequences... anticipate systemic vulnerabilities before deployment.",
        },
        {
          id: "q4",
          questionEn: "Which philosophical principles are invoked?",
          sampleAnswerEn: "Classical utilitarianism (and its limits under deep uncertainty), the precautionary principle, and virtue-based ethics.",
          evidenceQuoteEn: "Classical utilitarian calculations struggle when probabilities are deeply uncertain... philosophers increasingly invoke the precautionary principle alongside virtue-based ethics.",
        },
        {
          id: "q5",
          questionEn: "What is the author's ultimate position?",
          sampleAnswerEn: "Neither reckless acceleration nor blanket prohibition; societies need a normative framework, democratic oversight, and ethical accountability so moral reflection keeps pace with invention.",
          evidenceQuoteEn: "ethics cannot be reduced to a binary choice between reckless acceleration and blanket prohibition... True advancement demands that our capacity for moral reflection mature at least as rapidly as our capacity for invention.",
        },
      ],
      extraTaskFa: "نقش هر پاراگراف (P1 تا P6) را از میان Background، Claim، Evidence، Counterargument و Conclusion مشخص کن.",
      extraTaskSampleEn: "P1: Background & Thesis Claim | P2: Claim & Evidence (Critique of neutrality) | P3: Claim & Evidence (Critique of determinism) | P4: Claim & Philosophical Evidence (Unintended repercussions) | P5: Counterargument & Refutation | P6: Conclusion.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت فلسفی-دانشگاهی زیر را تحلیل کن و برای هرکدام یک جمله جدید بساز.",
      items: [
        { phrase: "Moral imperative", meaningFa: "الزام اخلاقی", matchVariants: ["moral imperative"] },
        { phrase: "Unintended repercussions", meaningFa: "پیامدهای ناخواسته", matchVariants: ["unintended repercussions"] },
        { phrase: "Ethical accountability", meaningFa: "پاسخگویی اخلاقی", matchVariants: ["ethical accountability"] },
        { phrase: "Technological determinism", meaningFa: "جبرگرایی فناورانه", matchVariants: ["technological determinism"] },
        { phrase: "Normative framework", meaningFa: "چارچوب هنجاری", matchVariants: ["normative framework"] },
      ],
      grammarFocusTitleFa: "Nominalization، جملات پیرو پیچیده، Hedging، همنشینی‌های آکادمیک و تضاد ضمنی",
      grammarFocusPointsFa: [
        "Nominalization: technological sophistication, ethical deliberation, democratic oversight, blanket prohibition",
        "Complex Subordinate Clauses: Because each wave..., it became tempting to assume that... / Unlike earlier mechanical tools whose failures were...",
        "Implicit Contrast: leverage is indifferent to direction / confusing mere acceleration with genuine civilization",
        "Academic Collocations: conflate X with Y, encode specific values, cascading consequences, facile dismissal",
      ],
      grammarMiniGuideFa: "در متون C1، تضاد همیشه با but بیان نمی‌شود؛ گاهی از طریق تقابل دو مفهوم موازی ساخته می‌شود (مثلاً confusing mere acceleration with genuine civilization یا not a nostalgic rejection, but a prerequisite).",
    },
    criticalReading: {
      instructionFa: "پیش‌فرض‌ها و محدودیت‌های استدلال فلسفی نویسنده را ارزیابی کن:",
      questions: [
        {
          questionEn: "What does the author take for granted?",
          guidanceFa: "آیا نویسنده فرض گرفته که «نظارت دموکراتیک» و اجماع بین‌المللی در رقابت‌های ژئوپلیتیکی واقعاً عملی است؟",
        },
        {
          questionEn: "Is the argument based on universal principles or cultural assumptions?",
          guidanceFa: "آیا تعریف «کرامت انسانی» یا «اصل احتیاط» در همه نظام‌های فلسفی و فرهنگی یکسان است؟",
        },
        {
          questionEn: "Does the author adequately address opposing positions?",
          guidanceFa: "در پاراگراف ۵ به هزینه تأخیر در درمان بیماری‌ها اشاره شده؛ آیا راه‌حل ارائه‌شده این تعارض را واقعاً حل می‌کند؟",
        },
        {
          questionEn: "What would make the argument more convincing?",
          guidanceFa: "مثلاً بررسی موردی یک فناوری مشخص (مثل CRISPR یا معاهده‌های کنترل تسلیحات) با داده‌های تاریخی.",
        },
      ],
    },
    retelling: {
      instructionFa: "استدلال نویسنده را بدون نگاه کردن به متن در ۱۲ تا ۱۵ جمله بازسازی کن و در پایان نقد کوتاهی درباره قوی‌ترین و ضعیف‌ترین بخش استدلال بنویس.",
      connectors: ["The essay opens by challenging", "Furthermore", "Although critics argue", "In conclusion", "The strongest/weakest point is"],
    },
  },
  {
    id: "c1-2-identity-globalized-world",
    level: "C1",
    topicNumber: 2,
    titleEn: "Identity in a Globalized World",
    titleFa: "هویت در جهانِ جهانی‌شده",
    textTypeEn: "Sociological Analysis",
    textTypeFa: "تحلیل جامعه‌شناختی",
    durationMinutes: 40,
    targetWordRangeFa: "۵۵۰ تا ۷۵۰ کلمه",
    passage: {
      titleEn: "Rooted Yet Mobile: Cultural Identity Under the Pressures of Globalization",
      subtitleEn: "Sociological Analysis • CEFR C1",
      paragraphs: [
        "For much of human history, identity formation unfolded within tightly bounded geographies. Language, religious ritual, kinship networks, and local memory formed a largely coherent horizon through which individuals understood who they were and where they belonged. Globalization has not erased these anchors, yet it has dramatically multiplied the cultural scripts available to modern citizens. Through transnational migration, digital media, and integrated markets, millions now inhabit overlapping symbolic worlds, compelling sociologists to rethink identity less as a fixed inheritance and more as an ongoing negotiation.",
        "Nowhere is this negotiation more visible than in contemporary migration. Moving across borders does not merely relocate a body in space; it frequently triggers a subtle experience of cultural displacement. Migrants and their children often find themselves translating constantly between domestic traditions and host-society expectations. At work or school, they may speak one language and adopt pragmatic norms of individualism, while at home they preserve collective loyalties, culinary rituals, and historical narratives inherited from an ancestral homeland.",
        "Sociologists emphasize that this encounter produces markedly different outcomes depending on social context, distinguishing sharply between cultural exchange and cultural assimilation. Genuine exchange implies mutual adaptation, in which distinct traditions enrich one another without demanding the erasure of difference. Assimilation, by contrast, operates asymmetrically: minority groups are pressured—explicitly through policy or implicitly through economic incentives—to abandon visible markers of heritage in order to secure social belonging and institutional trust.",
        "Yet globalization simultaneously generates a striking counter-reaction. As consumer brands, architectural styles, and English-language media homogenize urban landscapes from Seoul to São Paulo, many communities experience anxiety over losing their collective consciousness. In response, local movements frequently revive endangered dialects, regional crafts, and assertive nationalisms. Far from producing a uniform 'global village,' accelerated integration often sharpens defensive boundaries and intensifies nostalgia for an idealized, unchanging past.",
        "Between total assimilation and rigid traditionalism lies what cultural theorists describe as cultural hybridity—the emergence of layered identities that blend elements from multiple traditions into genuinely new forms. A second-generation musician fusing Persian classical modes with electronic jazz, or a bilingual novelist writing across two literary canons, is neither 'half-authentic' nor culturally confused. Likewise, urban neighborhoods shaped by multiple waves of migration regularly invent new dialects, fusion cuisines, and civic rituals that belong fully to the present rather than to a vanished past. Rather, hybrid identities demonstrate that culture is not a museum artifact preserved behind glass, but a living conversation continually reinterpreted by its participants.",
        "Still, celebrating hybridity too uncritically risks overlooking persistent structural inequities. Cosmopolitan mobility is far more accessible to affluent professionals holding privileged passports than to displaced refugees or low-wage migrant laborers who face legal exclusion. For many working-class newcomers, navigating two cultural worlds is experienced less as an exhilarating aesthetic adventure and more as an exhausting daily performance of vigilance, code-switching, and silent self-censorship. Digital diasporas and transnational family networks do help sustain emotional continuity across distance, enabling grandparents and grandchildren separated by oceans to share holidays, stories, and mother tongues in real time; yet virtual intimacy cannot fully substitute for legal security or civic dignity in the neighborhoods where people actually reside. Recognizing this contradiction prevents simplistic narratives: globalization neither uniformly destroys identity nor effortlessly liberates it. Instead, it reshapes the terrain on which individuals struggle to reconcile rootedness, dignity, and change.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن تحلیل جامعه‌شناختی، به رابطه هویت فردی، جمعی و جهانی‌شدن فکر کن:",
      questions: [
        "Is identity primarily individual or collective?",
        "Does globalization weaken cultural traditions?",
        "Can someone have multiple cultural identities?",
      ],
      predictionPromptFa: "۵ کلمه جامعه‌شناختی مرتبط با هویت، مهاجرت و فرهنگ حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره هویت فرهنگی، جهانی‌شدن و مهاجرت را بخوان و ارتباط مفاهیم فردی، اجتماعی و فرهنگی را مشخص کن.",
      focusPointsFa: [
        "تفاوت cultural exchange، cultural assimilation و cultural hybridity را پیدا کن.",
        "تناقض‌های جهانی‌شدن در پاراگراف ۴ و ۶ را شناسایی کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره تحلیل جامعه‌شناختی پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the author conceptualize cultural identity?",
          sampleAnswerEn: "Not as a fixed inheritance or museum artifact, but as an ongoing negotiation and living conversation shaped by overlapping cultural scripts.",
          evidenceQuoteEn: "rethink identity less as a fixed inheritance and more as an ongoing negotiation... culture is not a museum artifact preserved behind glass, but a living conversation.",
        },
        {
          id: "q2",
          questionEn: "What role does migration play?",
          sampleAnswerEn: "Migration triggers cultural displacement and forces migrants and their children to translate daily between ancestral domestic traditions and host-society expectations.",
          evidenceQuoteEn: "it frequently triggers a subtle experience of cultural displacement. Migrants and their children often find themselves translating constantly between domestic traditions and host-society expectations.",
        },
        {
          id: "q3",
          questionEn: "How does globalization influence belonging?",
          sampleAnswerEn: "It creates overlapping symbolic worlds and hybridity for some, while also provoking anxiety, nostalgia, defensive boundaries, and unequal access to belonging.",
          evidenceQuoteEn: "accelerated integration often sharpens defensive boundaries and intensifies nostalgia... Cosmopolitan mobility is far more accessible to affluent professionals... than to displaced refugees.",
        },
        {
          id: "q4",
          questionEn: "What is the difference between cultural exchange and cultural assimilation?",
          sampleAnswerEn: "Cultural exchange is mutual enrichment without erasing difference, whereas assimilation asymmetrically pressures minorities to abandon heritage to gain trust and belonging.",
          evidenceQuoteEn: "Genuine exchange implies mutual adaptation... Assimilation, by contrast, operates asymmetrically: minority groups are pressured... to abandon visible markers of heritage.",
        },
        {
          id: "q5",
          questionEn: "What contradictions does the author identify?",
          sampleAnswerEn: "First, homogenization sparks local revivals and defensive nationalism rather than a uniform global village; second, cosmopolitan hybridity is unequally available across class and legal status.",
          evidenceQuoteEn: "Far from producing a uniform 'global village,' accelerated integration often sharpens defensive boundaries... Cosmopolitan mobility is far more accessible to affluent professionals... than to displaced refugees.",
        },
      ],
      extraTaskFa: "سه مفهوم کلیدی Exchange، Assimilation و Hybridity را در سه جمله کوتاه متمایز کن.",
      extraTaskSampleEn: "Exchange: reciprocal cultural influence. Assimilation: asymmetric erasure of minority markers. Hybridity: creative fusion of multiple traditions into new layered identities.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت جامعه‌شناختی زیر را تحلیل کن و برای هرکدام مثال بساز.",
      items: [
        { phrase: "Cultural hybridity", meaningFa: "دورگه‌بودن فرهنگی", matchVariants: ["cultural hybridity"] },
        { phrase: "Collective consciousness", meaningFa: "آگاهی جمعی", matchVariants: ["collective consciousness"] },
        { phrase: "Identity formation", meaningFa: "شکل‌گیری هویت", matchVariants: ["identity formation"] },
        { phrase: "Cultural displacement", meaningFa: "جابه‌جایی فرهنگی", matchVariants: ["cultural displacement"] },
        { phrase: "Social belonging", meaningFa: "تعلق اجتماعی", matchVariants: ["social belonging"] },
      ],
      grammarFocusTitleFa: "زبان انتزاعی، استعاره‌ها، تمایزهای مفهومی، گروه‌های اسمی پیچیده و ابزارهای انسجام",
      grammarFocusPointsFa: [
        "Metaphorical Expressions: tightly bounded geographies, museum artifact preserved behind glass, living conversation, reshapes the terrain",
        "Conceptual Distinctions: less as X and more as Y / distinguishing sharply between A and B / neither X nor Y",
        "Cohesive Devices & Inversion: Nowhere is this negotiation more visible than... / Far from producing... / Still, celebrating...",
      ],
      grammarMiniGuideFa: "ساختار وارونگی منفی (Inversion) در ابتدای پاراگراف دوم — Nowhere is this negotiation more visible than... — لحن آکادمیک و تأکیدی سطح C1 ایجاد می‌کند.",
    },
    criticalReading: {
      instructionFa: "چارچوب جامعه‌شناختی نویسنده را نقد کن:",
      questions: [
        {
          questionEn: "Does the author treat cultures as fixed or dynamic?",
          guidanceFa: "به استعاره living conversation در برابر museum artifact در پاراگراف پنجم توجه کن.",
        },
        {
          questionEn: "Is globalization presented too positively or negatively?",
          guidanceFa: "آیا موازنه میان فرصت‌های هیبریدی و نابرابری‌های ساختاری حفظ شده است؟",
        },
        {
          questionEn: "Which voices or perspectives are excluded?",
          guidanceFa: "مثلاً جوامع بومی در خطر انقراض زبانی یا نسل سالخورده‌ای که مهاجرت نکرده‌اند اما محیطشان جهانی شده است.",
        },
        {
          questionEn: "Can the author's framework explain hybrid identities?",
          guidanceFa: "آیا مثال هنرمند دوزبانه می‌تواند تجربه روزمره افراد معمولی با هویت چندگانه را هم پوشش دهد؟",
        },
      ],
    },
    retelling: {
      instructionFa: "نظریه اصلی مقاله را بدون نگاه کردن به متن خلاصه کن و با یک مثال اجتماعی از دنیای واقعی آن را توضیح بده.",
      connectors: ["Historically", "By contrast", "Simultaneously", "Between these extremes", "However"],
    },
  },
  {
    id: "c1-3-psychology-decision-making",
    level: "C1",
    topicNumber: 3,
    titleEn: "The Psychology of Decision-Making",
    titleFa: "روان‌شناسی تصمیم‌گیری",
    textTypeEn: "Research-Based Article",
    textTypeFa: "مقاله پژوهش‌محور",
    durationMinutes: 40,
    targetWordRangeFa: "۵۵۰ تا ۷۵۰ کلمه",
    passage: {
      titleEn: "Why Smart Minds Make Flawed Choices: Insights From Behavioral Decision Research",
      subtitleEn: "Research-Based Article • CEFR C1",
      paragraphs: [
        "Classical economic theory long modeled human beings as consistent utility maximizers who gather relevant evidence, weigh probabilities accurately, and select the option that best serves their long-term interests. Yet everyday life repeatedly contradicts this idealized portrait: educated investors hold losing stocks far too long, patients ignore preventive medical advice, and experienced managers dismiss warning signs during major projects. A central research question in contemporary cognitive psychology asks why systematically flawed judgments persist even among intelligent, well-informed decision-makers.",
        "Rather than attributing these errors to mere carelessness, Nobel-winning behavioral research points to bounded rationality—the recognition that human judgment operates under strict constraints of time, attention, and mental energy. To navigate complex environments efficiently, the brain relies on fast mental shortcuts, or heuristics. While these shortcuts serve us well in routine settings, they produce predictable distortions whenever a problem requires statistical precision or counterintuitive reasoning.",
        "Among the most thoroughly documented distortions is confirmation bias, the tendency to search for, interpret, and recall evidence that validates preexisting beliefs while scrutinizing contradictory information far more harshly. In a widely cited laboratory paradigm, participants evaluating identical policy studies rated methodology as rigorous when the findings aligned with their political identity, but dismissed the exact same design as flawed when the results challenged it. Closely intertwined with this mechanism is cognitive dissonance: when people make a costly commitment—financial, romantic, or ideological—admitting error generates psychological discomfort. To reduce that tension, individuals often rationalize poor choices rather than revise them.",
        "Recent experimental work further demonstrates that emotions are not merely occasional disruptions to an otherwise cold decision-making process, but active informational signals operating beneath conscious awareness. Neuroimaging and behavioral trials suggest that subtle mood states exert a strong subconscious influence on risk perception: anxious participants overestimate low-probability threats and avoid prudent investments, whereas angry participants exhibit inflated optimism and take impulsive gambles. Crucially, participants in these studies rarely recognized that an unrelated emotional trigger—such as reading a stressful news clip beforehand—had shifted their financial calculations.",
        "Nevertheless, responsible researchers caution against overinterpreting laboratory findings. Many landmark experiments were conducted with university undergraduates in Western countries completing hypothetical monetary tasks for modest rewards, raising legitimate questions about ecological validity and cross-cultural generalizability. Furthermore, high-profile replication initiatives over the past decade revealed that several dramatic priming effects shrink substantially—or disappear altogether—when tested across larger, more diverse cohorts. Moreover, because most trials measure short-term reactions under controlled conditions, they establish statistical tendencies rather than deterministic laws; real-world experts operating with institutional checklists and collaborative peer review often outperform isolated laboratory subjects.",
        "Despite these methodological caveats, the practical implications of decision science are profound. Simply telling people to 'be objective' rarely neutralizes bias, since blind spots remain invisible from the inside and introspection often produces polished post-hoc rationalizations rather than genuine self-correction. Medical teams, aviation crews, and investment committees have therefore shifted away from relying solely on individual willpower toward institutionalizing external safeguards. Organizations and individuals achieve markedly better outcomes by redesigning choice environments—introducing pre-mortem analyses before launching projects, assigning formal devil's advocates to challenge group consensus, recording decision criteria in advance, and delaying irreversible decisions during periods of acute emotional arousal. Recognizing the limits of human rationality is not an admission of helplessness; it is the foundation of wiser judgment.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله پژوهشی، به نحوه تصمیم‌گیری انسان‌ها و نقش سوگیری‌های شناختی فکر کن:",
      questions: [
        "Are humans rational decision-makers?",
        "Why do people make choices against their own interests?",
        "Can people recognize their cognitive biases?",
      ],
      predictionPromptFa: "۵ اصطلاح روان‌شناسی یا پژوهشی که انتظار داری در متن ببینی بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله C1 درباره روان‌شناسی شناختی، سوگیری‌ها و تصمیم‌گیری را بخوان و مرز یافته پژوهشی و تفسیر را تشخیص بده.",
      focusPointsFa: [
        "به تفاوت میان یافته پژوهشی (Findings)، تفسیر پژوهشگر و محدودیت‌های روش‌شناختی (Limitations) توجه کن.",
        "نام سوگیری‌های مطرح‌شده و تأثیر احساسات را مشخص کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال پژوهشی زیر پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "What is the central research question?",
          sampleAnswerEn: "Why systematically flawed judgments persist even among intelligent, well-informed decision-makers.",
          evidenceQuoteEn: "A central research question in contemporary cognitive psychology asks why systematically flawed judgments persist even among intelligent, well-informed decision-makers.",
        },
        {
          id: "q2",
          questionEn: "Which cognitive biases are discussed?",
          sampleAnswerEn: "Bounded rationality / heuristics, confirmation bias, and cognitive dissonance (rationalizing costly past commitments).",
          evidenceQuoteEn: "bounded rationality... fast mental shortcuts, or heuristics... confirmation bias... cognitive dissonance.",
        },
        {
          id: "q3",
          questionEn: "How do emotions affect decision-making?",
          sampleAnswerEn: "Emotions act as subconscious signals shaping risk perception: anxiety increases threat overestimation and caution, whereas anger fosters inflated optimism and impulsive gambles.",
          evidenceQuoteEn: "anxious participants overestimate low-probability threats and avoid prudent investments, whereas angry participants exhibit inflated optimism and take impulsive gambles.",
        },
        {
          id: "q4",
          questionEn: "What evidence supports the findings?",
          sampleAnswerEn: "Nobel-winning behavioral research, laboratory policy-study evaluation paradigms, and neuroimaging/behavioral trials using unrelated emotional triggers.",
          evidenceQuoteEn: "In a widely cited laboratory paradigm, participants evaluating identical policy studies... Neuroimaging and behavioral trials suggest...",
        },
        {
          id: "q5",
          questionEn: "What limitations does the research acknowledge?",
          sampleAnswerEn: "Reliance on Western undergraduate samples, hypothetical low-stakes tasks, limited cross-cultural generalizability, and short-term controlled settings lacking real-world checklists or peer review.",
          evidenceQuoteEn: "Many landmark experiments were conducted with university undergraduates in Western countries completing hypothetical monetary tasks... raising legitimate questions about ecological validity.",
        },
      ],
      extraTaskFa: "پژوهش را در پنج گام ساختاری Research Question → Method → Findings → Limitations → Implications خلاصه کن.",
      extraTaskSampleEn: "RQ: Why do smart people make biased choices? Method: Lab paradigms & neuroimaging trials. Findings: Heuristics, confirmation bias, cognitive dissonance, and mood states distort choices subconsciously. Limitations: Western student samples & hypothetical tasks. Implications: Use pre-mortems, devil's advocates, and emotional cooling-off periods.",
    },
    vocabulary: {
      instructionFa: "پنج اصطلاح کلیدی علوم شناختی زیر را یاد بگیر و برای هرکدام جمله بساز.",
      items: [
        { phrase: "Cognitive dissonance", meaningFa: "ناهماهنگی شناختی", matchVariants: ["cognitive dissonance"] },
        { phrase: "Confirmation bias", meaningFa: "سوگیری تأییدی", matchVariants: ["confirmation bias"] },
        { phrase: "Bounded rationality", meaningFa: "عقلانیت محدود", matchVariants: ["bounded rationality"] },
        { phrase: "Decision-making process", meaningFa: "فرایند تصمیم‌گیری", matchVariants: ["decision-making process"] },
        { phrase: "Subconscious influence", meaningFa: "تأثیر ناخودآگاه", matchVariants: ["subconscious influence"] },
      ],
      grammarFocusTitleFa: "افعال گزارش پژوهشی، قیدگذاری علمی (Qualification)، زبان آماری و سبک آکادمیک",
      grammarFocusPointsFa: [
        "Research Reporting Verbs: asks, points to, demonstrates, suggest, caution against, establish",
        "Qualification & Precision: largely, rarely, statistical tendencies rather than deterministic laws, methodological caveats",
        "Academic Register: ecological validity, cross-cultural generalizability, pre-mortem analyses, acute emotional arousal",
      ],
      grammarMiniGuideFa: "در مقالات پژوهشی انتخاب فعل گزارش بسیار معنادار است: demonstrates یعنی شواهد قوی‌تر است، suggest یعنی یافته محتاطانه‌تر و در حال بررسی است، و caution against هشدار روش‌شناختی می‌دهد.",
    },
    criticalReading: {
      instructionFa: "اعتبار علمی و روش‌شناسی پژوهش‌های نقل‌شده را بسنج:",
      questions: [
        {
          questionEn: "Is the sample representative?",
          guidanceFa: "مشکل نمونه‌های WEIRD (دانشجویان غربی) در پاراگراف ۵ چه تأثیری بر تعمیم یافته‌ها دارد؟",
        },
        {
          questionEn: "Can the findings be generalized?",
          guidanceFa: "تصمیم مالی با ۵ دلار فرضی در آزمایشگاه چقدر شبیه خرید خانه یا جراحی پزشکی است؟",
        },
        {
          questionEn: "Does the research establish causation?",
          guidanceFa: "در آزمایش خواندن خبر استرس‌زا قبل از تصمیم مالی (مداخله آزمایشی) می‌توان رابطه علّی دید، اما در مشاهدات واقعی چطور؟",
        },
        {
          questionEn: "Are alternative explanations considered?",
          guidanceFa: "آیا برخی «سوگیری‌ها» ممکن است در محیط‌های پرریسک طبیعی، راهبردهای تکاملی کارآمدی باشند؟",
        },
        {
          questionEn: "Are the limitations adequately discussed?",
          guidanceFa: "با وجود اشاره به محدودیت‌ها در پاراگراف ۵، آیا نتیجه‌گیری پاراگراف ۶ بیش از حد قاطع است یا متعادل؟",
        },
      ],
    },
    retelling: {
      instructionFa: "پژوهش را بدون نگاه کردن به متن با ترتیب زیر بازسازی کن و در پایان یک کاربرد عملی از یافته‌ها برای زندگی یا کار خودت ارائه بده.",
      structureTemplate: ["Research Question", "Method", "Findings", "Limitations", "Implications"],
    },
  },
  {
    id: "c1-4-inequality-social-mobility",
    level: "C1",
    topicNumber: 4,
    titleEn: "Inequality and Social Mobility",
    titleFa: "نابرابری و تحرک اجتماعی",
    textTypeEn: "Political and Economic Analysis",
    textTypeFa: "تحلیل سیاسی و اقتصادی",
    durationMinutes: 40,
    targetWordRangeFa: "۵۵۰ تا ۷۵۰ کلمه",
    passage: {
      titleEn: "The Narrowing Ladder: Structural Inequality and the Fate of Social Mobility",
      subtitleEn: "Political and Economic Analysis • CEFR C1",
      paragraphs: [
        "Most modern societies justify economic disparities through an appealing moral premise: while not everyone will finish with identical wealth, everyone should begin with a fair chance to rise through effort and talent. Economists measure this promise through intergenerational mobility—the extent to which a child's adult income and occupation remain independent of their parents' economic standing. Yet comparative data collected over the past four decades reveal a sobering trend known as the 'Great Gatsby Curve': countries characterized by higher socioeconomic inequality consistently exhibit lower social mobility, suggesting that wide gaps at the top and bottom gradually harden into rigid class boundaries.",
        "Understanding why the ladder narrows requires looking beyond individual ambition toward structural disadvantage. Children born into low-income households frequently grow up in neighborhoods with underfunded public schools, higher exposure to environmental pollutants, unstable housing, and limited access to preventive healthcare. Because early childhood nutrition, safe study spaces, and enriching extracurricular networks shape cognitive and emotional development long before adulthood, two equally gifted teenagers often arrive at the labor market from vastly unequal starting lines.",
        "Education has traditionally been celebrated as the 'great equalizer,' yet empirical studies present a far more ambivalent picture. When higher education expands without equitable financing, rising tuition costs and unpaid internships act as subtle institutional barriers that filter out talented first-generation students. Simultaneously, affluent families invest heavily in private tutoring, elite test preparation, and legacy admissions networks. Rather than dissolving class hierarchies, educational credentials can inadvertently legitimize them—rewarding inherited advantage under the comforting banner of meritocracy.",
        "Even more decisive in the long run is the compounding power of wealth accumulation. Unlike wages, which depend on active labor and fluctuate with economic cycles, financial assets, real estate, and family businesses generate passive returns and cushion young adults against entrepreneurial risk. A graduate backed by family savings can afford to launch a startup, accept a low-paid apprenticeship in a prestigious firm, or buy a home early in adulthood, whereas a peer burdened by student debt must prioritize immediate survival over long-term opportunity. Over decades, these divergent early trajectories multiply quietly through compound interest, housing equity, and intergenerational transfers, widening wealth gaps far more dramatically than differences in annual salaries alone ever could.",
        "Policy debates over reversing this trajectory generally revolve around two complementary strategies: predistribution and redistribution. Predistributive reforms aim to equalize early-life opportunities through universal early childhood education, equitable school funding formulas decoupled from local property taxes, and accessible vocational pathways. Redistributive measures—including progressive inheritance taxation, capital-gains reform, and targeted child allowances—seek to curb extreme wealth concentration and fund public goods. Critics caution that aggressive taxation may dampen investment incentives or prompt capital flight, while proponents counter that entrenched inequality itself depresses aggregate demand and erodes democratic cohesion.",
        "Ultimately, the debate over inequality is not merely technical; it reflects competing visions of fairness, civic membership, and democratic stability. Societies with extreme concentrations of inherited advantage routinely suffer declining institutional trust, polarized politics, and wasted human talent—countless would-be scientists, engineers, teachers, and entrepreneurs who never gain the runway to contribute their abilities to the common good. If societies treat modest differences in reward as legitimate incentives while allowing inherited wealth to dictate life chances, meritocracy becomes an illusion. Restoring credible intergenerational mobility demands dismantling the quiet institutional barriers that turn accidents of birth into permanent destinies.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن تحلیل سیاسی-اقتصادی، به رابطه فرصت‌های برابر، پیشینه خانوادگی و تحرک اجتماعی فکر کن:",
      questions: [
        "Does everyone have equal opportunities?",
        "How much does family background influence success?",
        "Is economic inequality inevitable?",
      ],
      predictionPromptFa: "۵ اصطلاح اقتصادی-سیاسی مرتبط با نابرابری و تحرک اجتماعی حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله درباره نابرابری ساختاری، تحرک اجتماعی و توزیع ثروت را بخوان و چارچوب نظری نویسنده را شناسایی کن.",
      focusPointsFa: [
        "تعریف intergenerational mobility و مفهوم Great Gatsby Curve را پیدا کن.",
        "تفاوت راهکارهای predistribution و redistribution را در پاراگراف پنجم تشخیص بده.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره تحلیل سیاسی-اقتصادی پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How is social mobility defined?",
          sampleAnswerEn: "As intergenerational mobility: the extent to which a child's adult income and occupation are independent of their parents' economic standing.",
          evidenceQuoteEn: "intergenerational mobility—the extent to which a child's adult income and occupation remain independent of their parents' economic standing.",
        },
        {
          id: "q2",
          questionEn: "What structural factors affect opportunity?",
          sampleAnswerEn: "Underfunded public schools, environmental pollutants, unstable housing, limited healthcare, and unequal early childhood nutrition and study spaces.",
          evidenceQuoteEn: "neighborhoods with underfunded public schools, higher exposure to environmental pollutants, unstable housing, and limited access to preventive healthcare.",
        },
        {
          id: "q3",
          questionEn: "How does education influence inequality?",
          sampleAnswerEn: "It plays an ambivalent role: while meant to equalize, high tuition, unpaid internships, private tutoring, and elite networks can turn credentials into a system that legitimizes inherited advantage.",
          evidenceQuoteEn: "rising tuition costs and unpaid internships act as subtle institutional barriers... educational credentials can inadvertently legitimize them—rewarding inherited advantage under the comforting banner of meritocracy.",
        },
        {
          id: "q4",
          questionEn: "What role does inherited wealth play?",
          sampleAnswerEn: "Assets generate passive returns and cushion risk, letting wealthier youth launch startups, take prestigious low-paid apprenticeships, or buy homes while indebted peers focus on survival.",
          evidenceQuoteEn: "financial assets, real estate, and family businesses generate passive returns and cushion young adults against entrepreneurial risk.",
        },
        {
          id: "q5",
          questionEn: "Which policy interventions are discussed?",
          sampleAnswerEn: "Predistribution (universal early education, equitable school funding, vocational pathways) and redistribution (progressive inheritance taxes, capital-gains reform, child allowances).",
          evidenceQuoteEn: "Predistributive reforms aim to equalize early-life opportunities... Redistributive measures—including progressive inheritance taxation, capital-gains reform, and targeted child allowances...",
        },
      ],
      extraTaskFa: "دو رویکرد سیاست‌گذاری Predistribution و Redistribution را از نظر هدف و اثربخشی مقایسه کن.",
      extraTaskSampleEn: "Predistribution invests early (schools, early childhood, vocational paths) to level starting lines before market outcomes. Redistribution uses taxes and allowances after market outcomes to limit wealth concentration and fund public goods.",
    },
    vocabulary: {
      instructionFa: "پنج اصطلاح کلیدی اقتصاد سیاسی را بررسی کن و جمله بساز.",
      items: [
        { phrase: "Intergenerational mobility", meaningFa: "تحرک بین‌نسلی", matchVariants: ["intergenerational mobility"] },
        { phrase: "Structural disadvantage", meaningFa: "محرومیت ساختاری", matchVariants: ["structural disadvantage"] },
        { phrase: "Wealth accumulation", meaningFa: "انباشت ثروت", matchVariants: ["wealth accumulation"] },
        { phrase: "Institutional barriers", meaningFa: "موانع نهادی", matchVariants: ["institutional barriers"] },
        { phrase: "Socioeconomic inequality", meaningFa: "نابرابری اجتماعی-اقتصادی", matchVariants: ["socioeconomic inequality"] },
      ],
      grammarFocusTitleFa: "Nominalization، ساختارهای علت و معلول، استدلال پیچیده و زبان ارزیابانه",
      grammarFocusPointsFa: [
        "Nominalization: wealth accumulation, capital flight, democratic cohesion, equitable financing",
        "Cause-and-Effect Structures: Because early childhood nutrition..., two teenagers arrive... / Rather than dissolving..., credentials can inadvertently legitimize...",
        "Evaluative Language: sobering trend, comforting banner of meritocracy, permanent destinies, ambivalent picture",
      ],
      grammarMiniGuideFa: "نویسنده با اصطلاحاتی مثل 'under the comforting banner of meritocracy' نقدی ضمنی و تند را در قالب نثر رسمی آکادمیک بیان می‌کند—تشخیص این لایه ارزیابانه کلید درک C1 است.",
    },
    criticalReading: {
      instructionFa: "پیش‌فرض‌های ایدئولوژیک و تفکیک مفاهیم در متن را بررسی کن:",
      questions: [
        {
          questionEn: "Does the author distinguish equality of opportunity from equality of outcome?",
          guidanceFa: "در پاراگراف ۱ و ۶ نویسنده بر برابری فرصت تأکید می‌کند، اما آیا برخی سیاست‌های پاراگراف ۵ به سمت برابری نتیجه هم می‌روند؟",
        },
        {
          questionEn: "Are economic and social factors adequately separated?",
          guidanceFa: "نقش سرمایه فرهنگی خانواده (عادت مطالعه، ارتباطات، حمایت عاطفی) در کنار سرمایه مالی چقدر جدا شده است؟",
        },
        {
          questionEn: "What ideological assumptions influence the analysis?",
          guidanceFa: "نگرش نویسنده به نقش دولت رفاه و مالیات بر ارث به کدام مکتب اقتصادی نزدیک‌تر است؟",
        },
        {
          questionEn: "Are policy recommendations supported by evidence?",
          guidanceFa: "آیا شواهد تجربی از کشورهایی که مالیات ارث یا اصلاح بودجه مدارس اجرا کرده‌اند ارائه شده است؟",
        },
      ],
    },
    retelling: {
      instructionFa: "چارچوب تحلیلی نویسنده را بدون نگاه کردن به متن خلاصه کن و دو راهکار پیشنهادی (predistribution و redistribution) را از نظر اثربخشی مقایسه کن.",
      connectors: ["The analysis begins with", "Beyond individual effort", "Even more decisively", "In response, two strategies", "Comparing both"],
    },
  },
  {
    id: "c1-5-future-education-human-potential",
    level: "C1",
    topicNumber: 5,
    titleEn: "The Future of Education and Human Potential",
    titleFa: "آینده آموزش و شکوفایی ظرفیت انسانی",
    textTypeEn: "Academic Essay",
    textTypeFa: "مقاله دانشگاهی",
    durationMinutes: 40,
    targetWordRangeFa: "۵۵۰ تا ۷۵۰ کلمه",
    passage: {
      titleEn: "Educating for Autonomy: Metacognition and the Cultivation of Human Potential",
      subtitleEn: "Academic Essay • CEFR C1",
      paragraphs: [
        "Contemporary debates over educational reform frequently polarize into an unhelpful dichotomy: traditionalists insist that schools must transmit a rigorous core of disciplinary knowledge, whereas reformers argue that rapidly changing economies require teaching transferable twenty-first-century skills instead. Cognitive science, however, demonstrates that knowledge and skills are mutually constitutive rather than competing alternatives. Critical analysis cannot operate in an intellectual vacuum; one cannot evaluate historical evidence or diagnose a scientific anomaly without deep domain knowledge. Redefining human potential therefore requires moving beyond the binary of memorization versus skills toward cultivating adaptive, lifelong cognitive development.",
        "Central to this reorientation is metacognitive awareness—the learner's capacity to monitor, evaluate, and regulate their own thinking processes. Novice students frequently mistake passive familiarity, such as rereading highlighted notes, for genuine mastery. By contrast, learners trained in metacognitive strategies actively test their comprehension through retrieval practice, diagnose precisely where a reasoning chain breaks down, and select appropriate study tactics when encountering unfamiliar tasks. Empirical classroom interventions consistently show that explicit instruction in planning and self-monitoring yields substantial gains in both academic performance and confidence, particularly among students who previously struggled.",
        "Equally decisive is the challenge of transfer of learning—the ability to apply principles acquired in one context to novel, ill-structured problems in another. Traditional curricula often inadvertently inhibit transfer by presenting concepts in isolated chapters tested through predictable formulas. When assessments reward rapid recall under timed pressure, students learn to optimize for exam scores rather than conceptual depth. Consequently, standardized assessment, while administratively efficient for comparing large cohorts and tracking aggregate educational attainment, frequently fails to capture collaborative problem-solving, creative synthesis, or ethical judgment.",
        "To unlock broader human potential, learning scientists advocate a hybrid pedagogical model combining structured foundational instruction with inquiry-driven projects and formative feedback. Within such an ecosystem, personalized learning technologies can handle adaptive practice and immediate diagnostic feedback on core concepts, liberating educators to guide Socratic seminars, mentor interdisciplinary research, and scaffold intellectual autonomy. Under this division of labor, students gradually transition from compliant recipients of predetermined answers into self-directed thinkers capable of formulating original questions.",
        "Nonetheless, translating learning-science theory into system-wide practice confronts formidable institutional obstacles. Designing authentic, project-based assessments that remain fair and reliable across diverse schools demands far greater teacher training, smaller class sizes, and sustained public investment than multiple-choice testing. In addition, high-stakes university admissions and school accountability rankings still anchor institutional incentives to easily quantifiable test scores, discouraging administrators from experimenting with slower, deeper forms of inquiry. Moreover, learners differ markedly in prior knowledge and self-regulation; unstructured inquiry without careful scaffolding can overwhelm novices and widen achievement gaps rather than narrow them.",
        "Reimagining education around human potential is therefore neither a nostalgic defense of rote drills nor a utopian abandonment of structure. Comparative evidence from high-performing school systems suggests that lasting reform depends above all on elevating the craft of teaching—giving educators protected time for collaborative lesson design, formative coaching, and iterative reflection on how students actually reason. It requires disciplined curricula that honor foundational knowledge, assessment systems that measure deep transfer rather than superficial recall, and pedagogical cultures that nurture metacognitive reflection. Only by equipping learners with both rich mental models and the autonomy to update them can schools prepare humanity for an uncertain intellectual future.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله دانشگاهی، درباره نسبت دانش، مهارت، فراشناخت و سنجش استاندارد فکر کن:",
      questions: [
        "Should education prioritize knowledge or skills?",
        "Can intelligence be developed?",
        "How should schools measure human potential?",
      ],
      predictionPromptFa: "۵ اصطلاح علوم یادگیری و آموزش که انتظار داری در متن ببینی بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله دانشگاهی درباره علوم یادگیری، فراشناخت و آینده آموزش را بخوان و پیوند نظریه و عمل را بیاب.",
      focusPointsFa: [
        "ارتباط میان نظریه‌های علوم یادگیری (فراشناخت و انتقال یادگیری) و پیشنهادهای آموزشی پاراگراف ۴ را پیدا کن.",
        "محدودیت‌های اجرایی در پاراگراف ۵ را مشخص کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال دانشگاهی زیر پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the author define human potential?",
          sampleAnswerEn: "As adaptive, lifelong cognitive development combining deep foundational knowledge with transferable skills, metacognition, and intellectual autonomy.",
          evidenceQuoteEn: "Redefining human potential therefore requires moving beyond the binary of memorization versus skills toward cultivating adaptive, lifelong cognitive development.",
        },
        {
          id: "q2",
          questionEn: "What role does metacognition play?",
          sampleAnswerEn: "Metacognitive awareness enables learners to monitor and regulate thinking, avoid the illusion of passive familiarity, diagnose reasoning gaps, and improve performance and confidence.",
          evidenceQuoteEn: "learners trained in metacognitive strategies actively test their comprehension through retrieval practice, diagnose precisely where a reasoning chain breaks down, and select appropriate study tactics.",
        },
        {
          id: "q3",
          questionEn: "Why might standardized assessment be insufficient?",
          sampleAnswerEn: "Although efficient for tracking large cohorts, it rewards rapid recall under timed pressure and fails to capture transfer, collaborative problem-solving, creative synthesis, or ethical judgment.",
          evidenceQuoteEn: "standardized assessment, while administratively efficient... frequently fails to capture collaborative problem-solving, creative synthesis, or ethical judgment.",
        },
        {
          id: "q4",
          questionEn: "How can personalized learning improve outcomes?",
          sampleAnswerEn: "By handling adaptive practice and immediate diagnostic feedback on core concepts so educators can focus on Socratic seminars, interdisciplinary mentoring, and building intellectual autonomy.",
          evidenceQuoteEn: "personalized learning technologies can handle adaptive practice and immediate diagnostic feedback... liberating educators to guide Socratic seminars, mentor interdisciplinary research, and scaffold intellectual autonomy.",
        },
        {
          id: "q5",
          questionEn: "What limitations are associated with the proposed educational model?",
          sampleAnswerEn: "High costs of fair project-based assessment, need for extensive teacher training and smaller classes, and the risk that unstructured inquiry overwhelms novices and widens achievement gaps.",
          evidenceQuoteEn: "demands far greater teacher training, smaller class sizes, and sustained public investment... unstructured inquiry without careful scaffolding can overwhelm novices and widen achievement gaps.",
        },
      ],
      extraTaskFa: "سه مزیت و دو محدودیت مدل آموزشی پیشنهادی نویسنده را در دو بخش کوتاه خلاصه کن.",
      extraTaskSampleEn: "Advantages: 1) Unites deep knowledge with metacognitive skills. 2) Frees teachers for mentoring & seminars. 3) Promotes real transfer and autonomy. Limitations: 1) Expensive and hard to grade fairly at scale. 2) Insufficient scaffolding can overwhelm novices.",
    },
    vocabulary: {
      instructionFa: "پنج عبارت علوم تربیتی و شناختی زیر را بررسی کن و جمله بساز.",
      items: [
        { phrase: "Metacognitive awareness", meaningFa: "آگاهی فراشناختی", matchVariants: ["metacognitive awareness"] },
        { phrase: "Intellectual autonomy", meaningFa: "استقلال فکری", matchVariants: ["intellectual autonomy"] },
        { phrase: "Cognitive development", meaningFa: "رشد شناختی", matchVariants: ["cognitive development"] },
        { phrase: "Transfer of learning", meaningFa: "انتقال یادگیری", matchVariants: ["transfer of learning"] },
        { phrase: "Educational attainment", meaningFa: "سطح تحصیلات کسب‌شده", matchVariants: ["educational attainment"] },
      ],
      grammarFocusTitleFa: "همنشینی‌های آکادمیک، Nominalization، ساختارهای مجهول و ربط‌دهنده‌های منطقی",
      grammarFocusPointsFa: [
        "Academic Collocations: mutually constitutive, intellectual vacuum, formative feedback, scaffold intellectual autonomy, formidable institutional obstacles",
        "Logical Connectors: however, therefore, By contrast, Consequently, Nonetheless, Moreover",
        "Passive & Participial Structures: trained in metacognitive strategies, acquired in one context, tested through predictable formulas",
      ],
      grammarMiniGuideFa: "دقت کن چطور نویسنده در جمله پایانی از ساختار وارونگی با Only by + -ing استفاده می‌کند: Only by equipping learners... can schools prepare humanity — یکی از شاخص‌ترین ساختارهای تأکیدی C1/C2.",
    },
    criticalReading: {
      instructionFa: "واقع‌بینی و مقیاس‌پذیری مدل آموزشی را نقد کن:",
      questions: [
        {
          questionEn: "Does the author distinguish theory from practical implementation?",
          guidanceFa: "در پاراگراف ۵ شکاف بین نظریه و اجرا مطرح شده، اما آیا راهکار تأمین منابع برای اجرای آن ارائه شده است؟",
        },
        {
          questionEn: "Is the educational model scalable?",
          guidanceFa: "در سیستم‌های آموزشی با کلاس‌های ۴۰ نفره و بودجه محدود، سمینار سقراطی و ارزیابی پروژه‌محور چقدر قابل مقیاس است؟",
        },
        {
          questionEn: "Are differences between learners considered?",
          guidanceFa: "تفاوت دانش‌آموزان تازه‌کار (novices) با پیشرفته مطرح شده؛ آیا نیازهای یادگیری ویژه (neurodiversity) هم دیده شده است؟",
        },
        {
          questionEn: "Does the proposed assessment measure what it claims to measure?",
          guidanceFa: "ارزیابی پروژه‌محور چطور می‌تواند از تقلب (مثلاً تولید پروژه با هوش مصنوعی) و سوگیری نمره‌دهنده مصون بماند؟",
        },
      ],
    },
    retelling: {
      instructionFa: "مدل آموزشی پیشنهادی را بدون نگاه کردن به متن توضیح بده و سه مزیت و دو محدودیت آن را مشخص کن.",
      connectors: ["Rather than choosing between", "Central to this model is", "Furthermore", "Nonetheless", "In summary"],
    },
  },
];
