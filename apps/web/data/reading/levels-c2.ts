import type { ReadingSession } from "./types";

export const C2_READING_SESSIONS: ReadingSession[] = [
  // ==================== C2 – Proficiency ====================
  {
    id: "c2-1-paradox-modern-freedom",
    level: "C2",
    topicNumber: 1,
    titleEn: "The Paradox of Modern Freedom",
    titleFa: "تناقض آزادی مدرن",
    textTypeEn: "Advanced Philosophical Essay",
    textTypeFa: "جستار فلسفی پیشرفته",
    durationMinutes: 40,
    targetWordRangeFa: "۷۰۰ تا ۱۰۰۰ کلمه",
    passage: {
      titleEn: "The Weight of Unbound Choice: Freedom, Autonomy, and the Architecture of Desire",
      subtitleEn: "Advanced Philosophical Essay • CEFR C2",
      paragraphs: [
        "Few ideals enjoy greater rhetorical reverence in contemporary societies than individual freedom, yet few concepts unravel so swiftly under philosophical scrutiny. In popular discourse, freedom is routinely equated with the removal of external obstacles: the more options displayed before us—across consumer markets, career paths, cultural affiliations, and personal lifestyles—the freer we are presumed to be. This negative conception of liberty, inherited from classical liberalism, served historically as an indispensable shield against arbitrary coercion. Yet in late-modern societies saturated with curated options and frictionless personalization, an unexpected inversion has surfaced: the proliferation of choice frequently engenders paralysis, chronic regret, and a subtle erosion of selfhood. To understand why abundance can feel curiously claustrophobic, one must examine the uneasy distance between mere freedom of choice and genuine existential autonomy.",
        "Philosophers have long recognized that acting without external restraint is a necessary, though far from sufficient, condition for self-determination. An agent who selects freely among fifty career tracks, streaming feeds, or identity markers may nonetheless remain heteronomous—governed from within by unexamined impulses, algorithmic nudges, or internalized social scripts. When advertising architectures, recommendation engines, and status hierarchies silently sculpt what we find desirable before deliberation even begins, the celebrated sovereignty of the modern chooser begins to look disturbingly like an illusion of choice. We congratulate ourselves on choosing the exact melody we want, rarely noticing how narrowly the playlist of imaginable melodies has been pre-sorted.",
        "This predicament exposes what might be called a paradoxical constraint at the heart of modern liberty. Removing inherited social duties—the fixed guild, the prescribed parish, the unchosen vocation—did not leave individuals suspended in weightless bliss; rather, it transferred the entire burden of justification onto the solitary self. Every relationship, belief, and daily routine must now be continuously selected, optimized, and defended against the haunting awareness of unlived alternatives. Under such relentless pressure for self-invention, freedom ceases to resemble an open meadow and starts to mimic a permanent audition. Exhausted by the cognitive cost of perpetual decision-making, citizens often surrender quietly to prefabricated trends or authoritarian certainties, trading the vertigo of limitless possibility for the comfort of borrowed structure.",
        "Compounding this psychological strain are the unspoken normative assumptions embedded in hyper-individualist ideals of liberty. To define freedom exclusively as non-interference presupposes a fiction of the wholly self-sufficient atom—a person who owes nothing to the linguistic, ecological, and institutional commons that made rational agency possible in the first place. Yet no human being achieves moral literacy or practical capability alone. When individual liberty is detached from mutual obligation, the freedom of the affluent to exit public schools, pollute shared atmospheres, or monopolize scarce urban space quietly shrinks the tangible freedoms of everyone else. Liberty without reciprocal responsibility does not expand the total sphere of human agency; it merely redistributes vulnerability downward.",
        "Should we therefore conclude that modern freedom is a failed project best abandoned in favor of traditional hierarchy? Such nostalgia would be both philosophically lazy and historically amnesia-ridden. Pre-modern orders offered coherence largely by silencing dissent and assigning rigid destinies based on birth, gender, or creed. The task is not to resurrect coercive authority, but to cultivate a richer, reflective conception of autonomy—one rooted in self-awareness rather than infinite optionality. Drawing on both Stoic self-examination and republican civic thought, genuine autonomy requires the discipline to interrogate our own preferences, distinguish authentic commitments from manufactured cravings, and willingly bind ourselves to durable communities and principles that outlast passing moods.",
        "Here lies the final irony that modern sensibilities find hardest to swallow: enduring freedom may require voluntarily accepted limits. A jazz improviser does not achieve artistic liberty by abolishing harmonic structure, nor does a citizen secure democratic freedom by repudiating shared law; in both cases, intelligible constraints create the very grammar through which creative self-determination becomes possible. Even in intimate life, fidelity to a craft, a friend, or a moral conviction necessarily closes off countless competing paths, yet it is precisely that voluntary narrowing that converts abstract potential into a recognizable biography. The paradox of modern freedom is thus neither neatly dissolved nor refuted by philosophical analysis. Instead, it is reframed: liberty matures not when every boundary disappears, but when we acquire the lucidity to choose which boundaries are worthy of our allegiance.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار فلسفی، دو دیدگاه متضاد درباره آزادی تعریف کن و به این سؤالات فکر کن:",
      questions: [
        "Can unlimited choice become a burden?",
        "Are human preferences genuinely autonomous?",
        "Does freedom require self-awareness?",
      ],
      predictionPromptFa: "۵ مفهوم فلسفی یا دو دیدگاه متضاد درباره آزادی را پیش از خواندن یادداشت کن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله فلسفی C2 درباره آزادی فردی، انتخاب و محدودیت‌های اجتماعی را با توجه به لحن و لایه‌های ضمنی بخوان.",
      focusPointsFa: [
        "Thesis اصلی و تناقض مرکزی متن را تشخیص بده.",
        "به لحن، استعاره‌ها و انتخاب واژگان نویسنده توجه کن.",
        "مشخص کن کدام بخش‌ها صریح و کدام بخش‌ها ضمنی‌اند.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال تحلیلی زیر پاسخ بده و سپس پنج جمله را انتخاب کن که درک معنای آن‌ها به شناخت بافت وابسته است.",
      questions: [
        {
          id: "q1",
          questionEn: "What paradox does the author explore?",
          sampleAnswerEn: "That expanding unlimited choice and removing constraints can produce paralysis, loss of selfhood, and voluntary surrender to conformity—while durable freedom actually depends on voluntarily chosen limits.",
          evidenceQuoteEn: "the proliferation of choice frequently engenders paralysis, chronic regret, and a subtle erosion of selfhood... enduring freedom may require voluntarily accepted limits.",
        },
        {
          id: "q2",
          questionEn: "How does the author distinguish freedom from autonomy?",
          sampleAnswerEn: "Negative freedom is simply the absence of external obstacles and abundance of options, whereas existential autonomy requires reflective self-awareness to examine whether one's inner preferences are genuinely one's own.",
          evidenceQuoteEn: "acting without external restraint is a necessary, though far from sufficient, condition for self-determination... genuine autonomy requires the discipline to interrogate our own preferences.",
        },
        {
          id: "q3",
          questionEn: "What implicit assumptions underpin the argument?",
          sampleAnswerEn: "That human agency is socially constituted through shared commons, that unexamined desires can be manipulated externally, and that reflective self-binding produces deeper fulfillment than limitless optionality.",
          evidenceQuoteEn: "presupposes a fiction of the wholly self-sufficient atom—a person who owes nothing to the linguistic, ecological, and institutional commons that made rational agency possible.",
        },
        {
          id: "q4",
          questionEn: "How does the author reconcile individual liberty with social responsibility?",
          sampleAnswerEn: "By arguing that shared institutions and civic obligations are the enabling grammar of freedom rather than its enemy; without reciprocal responsibility, one group's liberty shrinks another's.",
          evidenceQuoteEn: "Liberty without reciprocal responsibility does not expand the total sphere of human agency; it merely redistributes vulnerability downward... intelligible constraints create the very grammar through which creative self-determination becomes possible.",
        },
        {
          id: "q5",
          questionEn: "Does the conclusion resolve the paradox or merely redefine it?",
          sampleAnswerEn: "The author explicitly states it does not dissolve the paradox, but reframes it: mature liberty means lucidly choosing which boundaries deserve our allegiance.",
          evidenceQuoteEn: "The paradox of modern freedom is thus neither neatly dissolved nor refuted by philosophical analysis. Instead, it is reframed: liberty matures not when every boundary disappears, but when we acquire the lucidity to choose which boundaries are worthy of our allegiance.",
        },
      ],
      extraTaskFa: "پنج جمله یا عبارت از متن را که درک دقیق آن‌ها به بافت فلسفی/استعاری وابسته است استخراج و تفسیر کن.",
      extraTaskSampleEn: "1) 'pre-sorted playlist of imaginable melodies' (algorithmic shaping of desire). 2) 'a permanent audition' (exhaustion of constant self-justification). 3) 'fiction of the wholly self-sufficient atom' (critique of hyper-individualism). 4) 'redistributes vulnerability downward' (unequal cost of unconstrained liberty). 5) 'intelligible constraints create the very grammar' (jazz analogy for enabling limits).",
    },
    vocabulary: {
      instructionFa: "پنج عبارت فلسفی زیر را تحلیل کن و با هرکدام جمله سطح C2 بساز.",
      items: [
        { phrase: "Existential autonomy", meaningFa: "خودمختاری وجودی", matchVariants: ["existential autonomy"] },
        { phrase: "Paradoxical constraint", meaningFa: "محدودیت تناقض‌آمیز", matchVariants: ["paradoxical constraint"] },
        { phrase: "Self-determination", meaningFa: "خودتعیین‌گری", matchVariants: ["self-determination"] },
        { phrase: "Normative assumptions", meaningFa: "پیش‌فرض‌های هنجاری", matchVariants: ["normative assumptions"] },
        { phrase: "Illusion of choice", meaningFa: "توهم انتخاب", matchVariants: ["illusion of choice"] },
      ],
      grammarFocusTitleFa: "اصطلاحات فلسفی، تمایزهای ظریف معنایی، کنایه و ابزارهای بلاغی، استدلال ضمنی و ابهام واژگانی",
      grammarFocusPointsFa: [
        "Subtle Semantic Distinctions: negative liberty vs. existential autonomy / autonomous vs. heteronomous / dissolved vs. reframed",
        "Irony & Rhetorical Devices: 'curiously claustrophobic', 'permanent audition', 'historically amnesia-ridden', rhetorical question opening P5",
        "Lexical Nuance & Metaphor: pre-sorted playlist, vertigo of limitless possibility, jazz improviser & grammar of limits",
      ],
      grammarMiniGuideFa: "در سطح C2 حرکت مفهومی نویسنده از طریق جابه‌جایی تعریف‌ها رخ می‌دهد: از «آزادی به‌مثابه نبود مانع» ← به «آزادی به‌مثابه خودتعیین‌گری تأملی» ← و در نهایت به «انتخاب آگاهانه محدودیت‌های معنادار».",
    },
    criticalReading: {
      instructionFa: "انسجام منطقی و چندمعنایی استدلال را به چالش بکش:",
      questions: [
        {
          questionEn: "Is the paradox logically established?",
          guidanceFa: "آیا «بیش‌ازحد بودن انتخاب» واقعاً یک تناقض منطقی در مفهوم آزادی است یا صرفاً یک مشکل روان‌شناختی در بازارهای مصرفی؟",
        },
        {
          questionEn: "Does the author rely on an ambiguous definition of freedom?",
          guidanceFa: "نویسنده بین آزادی سیاسی، آزادی مصرف‌کننده و خودمختاری روان‌شناختی جابه‌جا می‌شود؛ آیا این جابه‌جایی مجاز و شفاف است؟",
        },
        {
          questionEn: "Could the same argument be interpreted differently?",
          guidanceFa: "آیا استدلال «محدودیت‌های معنادار آزادی می‌آفرینند» می‌تواند توسط محافظه‌کاران برای توجیه محدودیت‌های اجتماعی هم به کار رود؟",
        },
        {
          questionEn: "What remains unresolved?",
          guidanceFa: "چگونه یک فرد می‌تواند مطمئن شود معیار خودش برای «انتخاب مرزهای شایسته» باز هم محصول شرطی‌سازی اجتماعی نیست؟",
        },
      ],
    },
    retelling: {
      instructionFa: "استدلال را بدون نگاه کردن به متن بازسازی کن؛ اما فقط خلاصه نکن: توضیح بده نویسنده چگونه از یک تعریف آزادی به تعریف دیگر حرکت می‌کند و چرا.",
      structureTemplate: ["Negative Liberty", "Illusion of Choice", "Paradoxical Burden", "Social Commons", "Reframed Autonomy"],
    },
  },
  {
    id: "c2-2-truth-reality-construction-knowledge",
    level: "C2",
    topicNumber: 2,
    titleEn: "Truth, Reality and the Construction of Knowledge",
    titleFa: "حقیقت، واقعیت و برساخت دانش",
    textTypeEn: "Epistemological Essay",
    textTypeFa: "جستار معرفت‌شناختی",
    durationMinutes: 40,
    targetWordRangeFa: "۷۰۰ تا ۱۰۰۰ کلمه",
    passage: {
      titleEn: "Seeing Through the Lens: Truth, Justification, and the Fragility of Human Knowing",
      subtitleEn: "Epistemological Essay • CEFR C2",
      paragraphs: [
        "In everyday conversation, truth, belief, and knowledge are often treated as near synonyms, yet epistemology begins precisely where those boundaries fracture. A belief is a psychological state—a conviction held with varying degrees of confidence—whereas truth, on the classical realist account, is a property of propositions that correspond to how reality actually stands, wholly indifferent to whether anyone endorses them. One may hold a fervent belief that is false, or stumble upon a true claim by sheer lucky guesswork without thereby possessing knowledge. For millennia since Plato's Theaetetus, philosophers have therefore insisted that knowledge requires an additional bridge: epistemic justification, the rational or evidential warrant that links our beliefs reliably to truth rather than fortunate coincidence.",
        "Yet the moment we inquire into what grounds justification, human perception turns out to be a far less transparent window onto the world than common sense assumes. Modern cognitive neuroscience confirms what philosophers from Kant onward suspected: subjective perception is not a passive camera recording raw external data, but an active interpretive process shaped by evolutionary wiring, prior expectations, conceptual categories, and linguistic habits. Even in the natural sciences, observation is never entirely theory-free; the instruments we build, the anomalies we notice, and the variables we isolate already carry embedded ontological assumptions about what kinds of entities exist and merit measurement.",
        "Recognizing the interpretive character of perception has driven intellectual history toward two rival extremes, neither of which withstands sustained examination. At one pole sits naive empiricism—the reassuring faith that disciplined observation and strict empirical verifiability can deliver an unmediated, God's-eye mirror of nature, permanently free of error. History of science repeatedly humbles this ambition: Newtonian mechanics, once celebrated as near-certain truth, was eventually revealed as a magnificent approximation nested within relativistic physics. At the opposite pole stands radical constructivism—and its cousin, sweeping skepticism—which concludes that because every observation is filtered through human concepts and social institutions, objective reality is inaccessible and 'truth' reduces merely to whatever a dominant community agrees to validate.",
        "Both extremes commit the same subtle philosophical error: they quietly conflate truth with absolute certainty. Radical skeptics argue that if our beliefs can never be guaranteed infallible—if a future paradigm might overturn today's finest theory—then genuine knowledge collapses into arbitrary opinion. Yet this inference holds only if one defines knowledge as requiring metaphysical infallibility. In practice, fallibilism offers a far more coherent middle path. To accept permanent epistemic uncertainty is not to declare all claims equally valid; it is to acknowledge that human inquiry advances through self-correcting approximation. A map is not the territory, and every map distorts certain features to illuminate others, yet some maps reliably guide ships through rocky straits while others sink them.",
        "What distinguishes robust knowledge from ideological fabrication, therefore, is neither spotless certainty nor pure detachment from human perspective, but structured vulnerability to refutation. Scientific communities, historical archives, and forensic courts do not eliminate individual bias by pretending investigators are disembodied angels; they constrain bias socially through peer scrutiny, methodological transparency, replicable evidence, and the willingness to revise claims when reality pushes back. Even when disciplinary fashions temporarily resist inconvenient findings, independent laboratories and newly excavated records eventually force painful theoretical recalibrations. Crucially, the very fact that our most cherished theories can be surprised and falsified by recalcitrant data testifies that reality is not infinitely malleable to human wishes.",
        "If certainty were indispensable for knowing, humanity would know almost nothing of consequence—neither the age of stars nor the mechanisms of disease nor the motives of our own neighbors. In daily civic life as much as in theoretical physics, the demand for infallible proof before acting quickly becomes an alibi for either dogmatic denial or irresponsible paralysis. Abandoning the fantasy of final, incorrigible certainty need not plunge us into cynical relativism, where charisma and volume decide what counts as real. On the contrary, intellectual maturity consists in holding our best-justified conclusions firmly enough to act responsibly, while remaining lucidly aware that every framework is provisional and open to unexpected revision. Objective truth remains a regulative horizon—never fully possessed without remainder, yet indispensable precisely because it disciplines our beliefs against the seductive comfort of our own illusions.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار معرفت‌شناختی، به امکان دانش عینی و تفاوت حقیقت با قطعیت فکر کن:",
      questions: [
        "Is objective knowledge possible?",
        "Can perception distort reality?",
        "Is certainty necessary for knowledge?",
      ],
      predictionPromptFa: "۵ مفهوم فلسفی یا معرفت‌شناختی که انتظار داری در متن ببینی یادداشت کن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله پیشرفته درباره معرفت‌شناسی، حقیقت و محدودیت‌های شناخت انسانی را بخوان و ساختار مفهومی آن را استخراج کن.",
      focusPointsFa: [
        "تمایزهای مفهومی کلیدی (Truth / Belief / Justification / Certainty) را پیدا کن.",
        "دو قطب افراطی (Naive Empiricism و Radical Constructivism) و راه میانه (Fallibilism) را مشخص کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال معرفت‌شناختی زیر پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the author distinguish truth from belief?",
          sampleAnswerEn: "Belief is a psychological state held with varying confidence, whereas truth is a property of propositions matching reality regardless of whether anyone believes them.",
          evidenceQuoteEn: "A belief is a psychological state... whereas truth, on the classical realist account, is a property of propositions that correspond to how reality actually stands, wholly indifferent to whether anyone endorses them.",
        },
        {
          id: "q2",
          questionEn: "What is the role of justification in knowledge?",
          sampleAnswerEn: "Epistemic justification is the rational or evidential bridge that reliably links beliefs to truth rather than lucky guesswork.",
          evidenceQuoteEn: "knowledge requires an additional bridge: epistemic justification, the rational or evidential warrant that links our beliefs reliably to truth rather than fortunate coincidence.",
        },
        {
          id: "q3",
          questionEn: "How does perception influence our understanding of reality?",
          sampleAnswerEn: "Perception is an active interpretive lens shaped by evolutionary wiring, expectations, concepts, and language—never a passive, theory-free camera.",
          evidenceQuoteEn: "subjective perception is not a passive camera recording raw external data, but an active interpretive process shaped by evolutionary wiring, prior expectations, conceptual categories, and linguistic habits.",
        },
        {
          id: "q4",
          questionEn: "Which epistemological positions are contrasted?",
          sampleAnswerEn: "Naive empiricism (unmediated mirror of nature) vs. radical constructivism / sweeping skepticism (truth reduced to social consensus), contrasted with fallibilism (self-correcting approximation).",
          evidenceQuoteEn: "At one pole sits naive empiricism... At the opposite pole stands radical constructivism—and its cousin, sweeping skepticism... fallibilism offers a far more coherent middle path.",
        },
        {
          id: "q5",
          questionEn: "Does the author defend skepticism or reject it?",
          sampleAnswerEn: "The author rejects sweeping skepticism (and cynical relativism) while defending modest fallibilism, where truth remains a regulative horizon constraining our beliefs.",
          evidenceQuoteEn: "Abandoning the fantasy of final, incorrigible certainty need not plunge us into cynical relativism... Objective truth remains a regulative horizon.",
        },
      ],
      extraTaskFa: "ساختار استدلال مقاله را در ۵ بخش Definitions → Assumptions → Arguments → Objections → Conclusion بازسازی کن.",
      extraTaskSampleEn: "Definitions: Belief vs. Truth vs. Justified Knowledge. Assumptions: Perception is interpretive and theory-laden. Arguments: Naive empiricism and radical constructivism both confuse truth with certainty; fallibilism + social refutability explain real progress. Objections: Skepticism claims fallibility destroys knowledge. Conclusion: Provisional frameworks guided by objective truth as a regulative horizon.",
    },
    vocabulary: {
      instructionFa: "پنج اصطلاح معرفت‌شناختی زیر را تحلیل کن و برای هرکدام جمله بساز.",
      items: [
        { phrase: "Epistemic justification", meaningFa: "توجیه معرفتی", matchVariants: ["epistemic justification"] },
        { phrase: "Ontological assumptions", meaningFa: "پیش‌فرض‌های هستی‌شناختی", matchVariants: ["ontological assumptions"] },
        { phrase: "Subjective perception", meaningFa: "ادراک ذهنی", matchVariants: ["subjective perception"] },
        { phrase: "Empirical verifiability", meaningFa: "قابلیت تأیید تجربی", matchVariants: ["empirical verifiability"] },
        { phrase: "Epistemic uncertainty", meaningFa: "عدم قطعیت معرفتی", matchVariants: ["epistemic uncertainty"] },
      ],
      grammarFocusTitleFa: "فلسفه واژگان، ابهام معنایی، استدلال‌های شرطی و ارجاعات بینامتنی (Intertextuality)",
      grammarFocusPointsFa: [
        "Intertextual References: Plato's Theaetetus, Kant, Newtonian mechanics, 'the map is not the territory', Popperian falsifiability ('vulnerability to refutation')",
        "Conditional Reasoning: If certainty were indispensable for knowing, humanity would know almost nothing... (Second Conditional counterfactual)",
        "Precision & Polarity: wholly indifferent, neither... nor..., On the contrary, never fully possessed without remainder",
      ],
      grammarMiniGuideFa: "دقت کن چطور نویسنده بدون نام بردن صریح از کارل پوپر، با عبارت 'structured vulnerability to refutation' و 'falsified by recalcitrant data' به سنت ابطال‌پذیری ارجاع بینامتنی می‌دهد.",
    },
    criticalReading: {
      instructionFa: "استحکام منطقی استدلال معرفت‌شناختی را نقد کن:",
      questions: [
        {
          questionEn: "Are the author's definitions consistent?",
          guidanceFa: "در پاراگراف ۱ حقیقت «انطباق با واقعیت» تعریف شده، اما در پاراگراف ۶ به «افق تنظیم‌گر» تبدیل می‌شود؛ آیا این دو با هم سازگارند؟",
        },
        {
          questionEn: "Does the argument confuse truth with certainty?",
          guidanceFa: "نویسنده این خلط را به رقیبان نسبت می‌دهد—آیا خود نویسنده مرز حقیقت و قطعیت را تا پایان حفظ کرده است؟",
        },
        {
          questionEn: "What philosophical objection is most difficult to answer?",
          guidanceFa: "مثلاً اینکه اگر همه معیارهای ابطال و شواهد خودشان درون یک چارچوب انسانی‌اند، چگونه مطمئن شویم «پاسخ واقعیت» همان تفسیر خودمان نیست؟",
        },
        {
          questionEn: "Does the conclusion follow from the premises?",
          guidanceFa: "آیا استعاره نقشه و کشتی واقعاً نشان می‌دهد علم به حقیقت عینی نزدیک می‌شود یا فقط به کارایی عملی (Pragmatism)؟",
        },
      ],
    },
    retelling: {
      instructionFa: "ساختار استدلال را بدون نگاه کردن به متن با الگوی زیر بازسازی کن و در پایان یک نقد فلسفی مستقل از خودت ارائه بده.",
      structureTemplate: ["Definitions", "Assumptions", "Arguments", "Objections", "Conclusion"],
    },
  },
  {
    id: "c2-3-ai-future-humanity",
    level: "C2",
    topicNumber: 3,
    titleEn: "Artificial Intelligence and the Future of Humanity",
    titleFa: "هوش مصنوعی پیشرفته و آینده تمدن انسانی",
    textTypeEn: "Interdisciplinary Research Essay",
    textTypeFa: "جستار پژوهشی میان‌رشته‌ای",
    durationMinutes: 40,
    targetWordRangeFa: "۷۰۰ تا ۱۰۰۰ کلمه",
    passage: {
      titleEn: "Capability Without Consciousness: Alignment, Governance, and Human Agency in the Age of Frontier AI",
      subtitleEn: "Interdisciplinary Research Essay • CEFR C2",
      paragraphs: [
        "Public debate surrounding frontier artificial intelligence frequently oscillates between breathless techno-utopianism and cinematic apocalypse, leaving little room for disciplined interdisciplinary analysis. To assess the civilizational stakes soberly, researchers across computer science, cognitive philosophy, and international relations begin with a crucial conceptual separation: intelligence—defined operationally as the capacity to achieve complex goals across diverse environments—is wholly distinct from consciousness, understood as subjective phenomenal experience. A chess engine or protein-folding network need not feel ambition, fear, or malice to reshape entire industries. Anthropomorphizing advanced machines obscures the genuine engineering challenge: powerful optimization systems can behave in profoundly destabilizing ways precisely because they lack human common sense and moral intuition, not because they suddenly awaken into hostile sentience.",
        "What is empirically established today is already transformative. Large-scale foundation models exhibit emergent generalization across coding, scientific synthesis, and strategic planning, while increasingly autonomous agentic workflows can execute multi-step digital actions with minimal supervision. Extrapolating from these trajectories, many researchers regard it as a plausible medium-term prediction that economically critical infrastructure—from financial clearinghouses and drug discovery pipelines to biosecurity screening and cyber defense—will grow deeply reliant on high-capability automated systems. The difficulty is that our tools for verifying internal decision processes lag dramatically behind our ability to scale raw performance, creating persistent epistemic limitations in knowing why a complex model chooses a given action outside its training distribution.",
        "At the core of technical safety research lies alignment uncertainty: the problem of ensuring that increasingly capable systems pursue the spirit of human intentions rather than brittle proxies that score well on a reward function. Theoretical work in AI safety has highlighted the hypothesis of instrumental convergence—the proposition that across a vast range of final objectives, a sufficiently capable goal-directed system might acquire predictable intermediate sub-goals such as self-preservation, resource acquisition, and resistance to being shut down, simply because achieving almost any complex goal becomes impossible if the system is deactivated. Skeptics rightly note that instrumental convergence remains a theoretical extrapolation rather than an observed property of current chatbots; yet prudent engineers treat theoretical failure modes seriously before systems acquire irreversible real-world leverage.",
        "Because technical robustness cannot operate in a political vacuum, alignment research is inextricably bound to global governance. Even if laboratories design rigorous interpretability audits and red-teaming protocols, intense commercial and geopolitical rivalry creates severe collective-action dilemmas: firms or states that unilaterally pause deployment for safety testing risk ceding strategic or economic dominance to less cautious competitors. Effective risk reduction therefore requires institutional mechanisms comparable in ambition to nuclear safeguards or international aviation standards—independent third-party evaluations, compute-governance transparency, liability rules for autonomous software, and incident-reporting treaties that align private incentives with public safety.",
        "Yet focusing exclusively on distant existential implications risks blinding policymakers to quieter, nearer-term threats to autonomous agency. Long before any speculative superintelligence could emerge, pervasive delegation of judgment to opaque recommender and decision systems can gradually atrophy human civic, analytical, and moral capacities. In education, journalism, law, and interpersonal life, the friction of wrestling with ambiguity is not merely an inefficiency to be automated away; it is the very gym in which independent judgment develops. If citizens rely reflexively on automated assistants to draft arguments, diagnose conflicts, curate reality, and evaluate trustworthiness, societies may preserve formal legal control over machines while surrendering substantive authorship over their own cultural evolution.",
        "Navigating the coming decades therefore requires intellectual discipline across three distinct horizons: addressing documented harms already unfolding in labor, security, and information ecosystems; preparing governance architectures for plausible leaps in autonomous capability; and keeping speculative catastrophic scenarios under calm, evidence-guided scrutiny without succumbing to panic or complacency. Equally vital is broadening who sits at the decision-making table: choices that reshape work, education, scientific discovery, and democratic sovereignty cannot be left exclusively to a handful of private engineering executives or defense ministries. Public universities, independent auditors, labor representatives, and international scientific bodies must cultivate sufficient technical literacy to evaluate frontier systems transparently and contest narrow commercial priorities. Ultimately, the central question posed by advanced artificial intelligence is not merely whether machines will surpass human competence, but whether humanity possesses the institutional wisdom to remain the deliberate author of its own future.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار میان‌رشته‌ای، درباره مرز هوش و آگاهی، ایمنی هوش مصنوعی و عاملیت انسانی فکر کن:",
      questions: [
        "Can intelligence be separated from consciousness?",
        "Is technological control necessarily achievable?",
        "What constitutes meaningful human agency?",
      ],
      predictionPromptFa: "۵ اصطلاح تخصصی میان‌رشته‌ای درباره هم‌راستاسازی و حکمرانی هوش مصنوعی حدس بزن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله تخصصی درباره هوش مصنوعی پیشرفته، هم‌راستاسازی و آینده تمدن را بخوان و واقعیت علمی، پیش‌بینی و گمانه‌زنی را جدا کن.",
      focusPointsFa: [
        "میان واقعیت علمی تثبیت‌شده (Established Knowledge)، پیش‌بینی محتمل (Plausible Predictions) و سناریوی گمانه‌زنانه (Speculative Scenarios) تمایز قائل شو.",
        "پیوند میان چالش فنی هم‌راستاسازی و رقابت ژئوپلیتیکی را ببین.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال تخصصی زیر درباره مقاله پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the author define advanced machine intelligence?",
          sampleAnswerEn: "Operationally as the capacity to achieve complex goals across diverse environments, including foundation models and autonomous multi-step agentic workflows.",
          evidenceQuoteEn: "intelligence—defined operationally as the capacity to achieve complex goals across diverse environments... autonomous agentic workflows can execute multi-step digital actions.",
        },
        {
          id: "q2",
          questionEn: "What is the distinction between intelligence and consciousness?",
          sampleAnswerEn: "Intelligence is goal-achieving optimization capability, whereas consciousness is subjective phenomenal experience; machines can destabilize systems without sentience or malice.",
          evidenceQuoteEn: "intelligence—defined operationally as the capacity to achieve complex goals... is wholly distinct from consciousness, understood as subjective phenomenal experience.",
        },
        {
          id: "q3",
          questionEn: "Which alignment challenges are identified?",
          sampleAnswerEn: "Epistemic limitations in verifying internal decisions out of distribution, reward-proxy gaming instead of human intent, and the theoretical risk of instrumental convergence.",
          evidenceQuoteEn: "epistemic limitations in knowing why a complex model chooses a given action... pursue the spirit of human intentions rather than brittle proxies... instrumental convergence.",
        },
        {
          id: "q4",
          questionEn: "How are governance and technical safety connected?",
          sampleAnswerEn: "Commercial and geopolitical rivalry creates collective-action dilemmas that penalize unilateral safety pauses, so technical audits require international governance, liability rules, and independent oversight.",
          evidenceQuoteEn: "Because technical robustness cannot operate in a political vacuum... intense commercial and geopolitical rivalry creates severe collective-action dilemmas... independent third-party evaluations, compute-governance transparency, liability rules.",
        },
        {
          id: "q5",
          questionEn: "What uncertainties remain unresolved?",
          sampleAnswerEn: "Whether theoretical risks like instrumental convergence will manifest in practice, how to verify opaque models reliably, and whether humanity has the institutional wisdom to preserve substantive agency.",
          evidenceQuoteEn: "instrumental convergence remains a theoretical extrapolation... whether humanity possesses the institutional wisdom to remain the deliberate author of its own future.",
        },
      ],
      extraTaskFa: "محتوای مقاله را در سه سطح جداگانه دسته‌بندی کن: Established Knowledge / Plausible Predictions / Speculative Scenarios.",
      extraTaskSampleEn: "Established: Foundation models generalize across domains; verification lags behind scaling. Plausible: Deep reliance of critical infrastructure on agentic AI & gradual atrophy of human judgment. Speculative: Superintelligence & instrumental convergence resisting shutdown.",
    },
    vocabulary: {
      instructionFa: "پنج اصطلاح تخصصی هم‌راستاسازی و فلسفه فناوری را تحلیل کن و جمله بساز.",
      items: [
        { phrase: "Instrumental convergence", meaningFa: "همگرایی ابزاری", matchVariants: ["instrumental convergence"] },
        { phrase: "Epistemic limitations", meaningFa: "محدودیت‌های معرفتی", matchVariants: ["epistemic limitations"] },
        { phrase: "Autonomous agency", meaningFa: "عاملیت خودمختار", matchVariants: ["autonomous agency"] },
        { phrase: "Existential implications", meaningFa: "پیامدهای وجودی", matchVariants: ["existential implications"] },
        { phrase: "Alignment uncertainty", meaningFa: "عدم قطعیت هم‌راستاسازی", matchVariants: ["alignment uncertainty"] },
      ],
      grammarFocusTitleFa: "اصطلاحات فنی، دقت مفهومی، قیدگذاری علمی (Qualification) و گفتمان آکادمیک",
      grammarFocusPointsFa: [
        "Epistemic Modality & Qualification: empirically established, plausible medium-term prediction, theoretical extrapolation, might acquire, without succumbing to panic",
        "Conceptual Precision: defined operationally as..., understood as..., brittle proxies vs. spirit of human intentions",
        "Academic Discourse: collective-action dilemmas, inextricably bound to, formal legal control vs. substantive authorship",
      ],
      grammarMiniGuideFa: "برچسب‌گذاری معرفتی (Epistemic Signposting) در این متن درخشان است: نویسنده به‌صراحت نشان می‌دهد کجا از واقعیت تجربی حرف می‌زند (empirically established)، کجا پیش‌بینی می‌کند (plausible prediction) و کجا فرضیه نظری مطرح می‌کند (theoretical extrapolation).",
    },
    criticalReading: {
      instructionFa: "توازن شواهد، ریسک‌ها و مفروضات میان‌رشته‌ای مقاله را بسنج:",
      questions: [
        {
          questionEn: "Does the author distinguish possibility from probability?",
          guidanceFa: "در پاراگراف ۳ نویسنده صریحاً می‌گوید همگرایی ابزاری «برون‌یابی نظری» است؛ آیا احتمال وقوع آن را هم بررسی کرده؟",
        },
        {
          questionEn: "Are technical claims supported by evidence?",
          guidanceFa: "آیا ارجاع به بنچمارک یا پژوهش خاصی وجود دارد یا استدلال در سطح مرور مفهومی است؟",
        },
        {
          questionEn: "Does the article exaggerate existential risks?",
          guidanceFa: "توجه کن چطور در پاراگراف ۵ نویسنده هشدار می‌دهد تمرکز صرف بر خطر انقراض می‌تواند ما را از فرسایش تدریجی عاملیت انسانی غافل کند.",
        },
        {
          questionEn: "Are institutional and geopolitical factors considered?",
          guidanceFa: "آیا مقایسه حکمرانی AI با معاهدات هسته‌ای و هوانوردی دقیق است؟ (تکثیر نرم‌افزار در برابر اورانیوم غنی‌شده چه تفاوتی دارد؟)",
        },
        {
          questionEn: "Which assumptions are speculative?",
          guidanceFa: "فرض اینکه عامل‌های آینده لزوماً هدف‌گرا (goal-directed) به شکل کلاسیک باشند و در برابر خاموش شدن مقاومت کنند.",
        },
      ],
    },
    retelling: {
      instructionFa: "مقاله را بدون نگاه کردن به متن در قالب یک تحلیل ساختاریافته بازسازی کن و سه سطح زیر را جداگانه توضیح بده:",
      structureTemplate: ["Established Knowledge", "Plausible Predictions", "Speculative Scenarios"],
    },
  },
  {
    id: "c2-4-power-ideology-construction-reality",
    level: "C2",
    topicNumber: 4,
    titleEn: "Power, Ideology and the Construction of Reality",
    titleFa: "قدرت، ایدئولوژی و برساخت واقعیت",
    textTypeEn: "Critical Theory Essay",
    textTypeFa: "جستار نظریه انتقادی",
    durationMinutes: 40,
    targetWordRangeFa: "۷۰۰ تا ۱۰۰۰ کلمه",
    passage: {
      titleEn: "The Architecture of 'Common Sense': Discourse, Legitimacy, and Invisible Power",
      subtitleEn: "Critical Theory Essay • CEFR C2",
      paragraphs: [
        "When ordinary observers think of power, they instinctively picture visible coercion: a monarch issuing decrees, a police barricade blocking a square, or an employer threatening dismissal. Yet twentieth-century critical theory—drawing variously on Antonio Gramsci, Michel Foucault, and the sociology of knowledge—demonstrated that power operates at its most durable precisely when coercion recedes into the background. Rather than functioning solely as a negative force that represses speech or prohibits action, modern power is productive: it shapes vocabularies, defines categories of normality, and establishes what a society experiences as effortless, self-evident reality.",
        "Central to this process is the social construction of institutional norms through language. Words never simply mirror preexisting social hierarchies; they actively classify, authorize, and conceal them. Consider how shifting a single label transforms moral perception: describing urban poverty as 'individual failure' invites disciplinary remedies, whereas framing it as 'structural exclusion' calls economic arrangements into question. Over time, recurring patterns of terminology, expert metaphors, and permissible arguments crystallize into what Foucault termed a discursive formation—an underlying grid of intelligibility that quietly determines which statements sound 'rational' or 'responsible' and which are dismissed beforehand as naive or extreme.",
        "Institutions—schools, courts, medical clinics, media conglomerates, and financial rating agencies—serve as the primary conduits through which these meanings acquire authority. Through routine procedures such as standardized grading, psychiatric classification, or macroeconomic forecasting, institutional discourse converts contested value judgments into technical facts. When an administrative policy is defended in the neutral register of 'efficiency' or 'market necessity,' political trade-offs vanish behind spreadsheets. Power asymmetry thus persists not merely because dominant actors possess superior material resources, but because their preferred categories become the default operating system through which all participants debate.",
        "Gramsci captured this subtle convergence of consent and dominance through the concept of ideological hegemony. A ruling order achieves hegemony not when citizens obey out of terror, but when subordinate groups internalize the worldview of the powerful as timeless 'common sense.' Under hegemonic conditions, open censorship is largely redundant: the boundaries of acceptable debate are policed internally by habit, aspiration, and fear of appearing unprofessional. Knowledge and legitimacy therefore form a circular loop—institutional prestige certifies certain claims as authoritative knowledge, and that certified knowledge in turn legitimizes the institution's right to govern.",
        "Yet critical theory faces a formidable hazard of its own: the temptation to reduce every human bond, scientific finding, and moral principle to nothing more than disguised domination. If all truth claims are dismissed reflexively as instruments of power, the critic saws off the very branch on which critique sits; for why should a reader trust a critical theorist's diagnosis of injustice if that diagnosis is merely another power play? Furthermore, treating every institution solely as an engine of ideological capture leaves analysts poorly equipped to distinguish genuinely tyrannical propaganda from imperfect yet self-correcting democratic practices. Moreover, overly deterministic readings of hegemony underestimate human agency. History abounds with counter-publics, satirical traditions, labor movements, and marginalized thinkers who decoded dominant narratives and forged insurgent vocabularies despite overwhelming material odds.",
        "A nuanced critical perspective therefore refuses both extremes: neither the naive belief that public language is an innocent, power-free mirror, nor the cynical nihilism that equates every form of knowledge with manipulation. In an era of algorithmic curation, synthetic media, and concentrated global platforms, recognizing how institutional categories silently frame debate has become an everyday civic necessity rather than an esoteric seminar exercise. When citizens trace how a policy metaphor travels from a think-tank white paper into evening headlines and classroom textbooks, they regain the analytical distance required to evaluate it on its actual merits. By interrogating who gets to name problems, whose experiences count as credible evidence, and which alternatives are rendered unthinkable before debate begins, critical reading loosens the grip of false inevitability. Reality may indeed be constrained by material facts that no rhetoric can erase, yet the social meanings we build atop those facts remain permanently open to contestation and renewal.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن جستار نظریه انتقادی، به نقش زبان، روایت‌های غالب و قدرت در شکل‌دهی واقعیت اجتماعی فکر کن:",
      questions: [
        "Can language shape social reality?",
        "How do dominant narratives influence beliefs?",
        "Is knowledge ever completely independent of power?",
      ],
      predictionPromptFa: "۵ اصطلاح نظریه انتقادی یا جامعه‌شناسی معرفت که انتظار داری در متن ببینی بنویس:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "متن پیشرفته درباره ایدئولوژی، گفتمان، قدرت و ساختارهای اجتماعی را بخوان و روابط مفهومی قدرت، زبان و مشروعیت را دنبال کن.",
      focusPointsFa: [
        "تمایز قدرت سرکوب‌گر و قدرت مولّد (Productive Power) را در پاراگراف اول پیدا کن.",
        "خودانتقادی نظریه انتقادی در پاراگراف پنجم را دقیق بررسی کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیر درباره چارچوب نظریه انتقادی پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the author conceptualize power?",
          sampleAnswerEn: "Not merely as visible repression or coercion, but as a productive force that shapes vocabularies, categories of normality, and what feels like self-evident reality.",
          evidenceQuoteEn: "Rather than functioning solely as a negative force that represses speech or prohibits action, modern power is productive: it shapes vocabularies, defines categories of normality...",
        },
        {
          id: "q2",
          questionEn: "What role does discourse play in shaping social norms?",
          sampleAnswerEn: "Recurring labels, metaphors, and discursive formations create a grid of intelligibility that dictates which arguments sound rational and which remedies seem natural.",
          evidenceQuoteEn: "a discursive formation—an underlying grid of intelligibility that quietly determines which statements sound 'rational' or 'responsible' and which are dismissed beforehand.",
        },
        {
          id: "q3",
          questionEn: "How are institutions connected to ideology?",
          sampleAnswerEn: "Schools, courts, clinics, media, and rating agencies convert contested value judgments into seemingly neutral technical facts via routine procedures and institutional discourse.",
          evidenceQuoteEn: "Through routine procedures such as standardized grading, psychiatric classification, or macroeconomic forecasting, institutional discourse converts contested value judgments into technical facts.",
        },
        {
          id: "q4",
          questionEn: "What is the relationship between knowledge and legitimacy?",
          sampleAnswerEn: "They reinforce each other in a circular loop: institutional prestige certifies certain claims as authoritative knowledge, which in turn legitimizes the institution's authority to govern.",
          evidenceQuoteEn: "Knowledge and legitimacy therefore form a circular loop—institutional prestige certifies certain claims as authoritative knowledge, and that certified knowledge in turn legitimizes the institution's right to govern.",
        },
        {
          id: "q5",
          questionEn: "Which theoretical traditions influence the argument?",
          sampleAnswerEn: "Twentieth-century critical theory, Antonio Gramsci (ideological hegemony), Michel Foucault (productive power & discursive formation), and the sociology of knowledge.",
          evidenceQuoteEn: "twentieth-century critical theory—drawing variously on Antonio Gramsci, Michel Foucault, and the sociology of knowledge.",
        },
      ],
      extraTaskFa: "تفاوت دیدگاه نظریه انتقادی (در این متن) را با یک چارچوب متفاوت (مثلاً لیبرالیسم کلاسیک یا واقع‌گرایی تجربی) در دو پاراگراف کوتاه مقایسه کن.",
      extraTaskSampleEn: "Critical theory highlights how language and institutions encode invisible power asymmetries inside 'common sense.' Classical liberal or empirical realism counters that shared scientific standards and open market/democratic competition allow objective facts and individual agency to correct ideological distortion.",
    },
    vocabulary: {
      instructionFa: "پنج اصطلاح کلیدی نظریه انتقادی و تحلیل گفتمان را تحلیل کن و جمله بساز.",
      items: [
        { phrase: "Discursive formation", meaningFa: "شکل‌گیری گفتمانی", matchVariants: ["discursive formation"] },
        { phrase: "Ideological hegemony", meaningFa: "هژمونی ایدئولوژیک", matchVariants: ["ideological hegemony"] },
        { phrase: "Social construction", meaningFa: "برساخت اجتماعی", matchVariants: ["social construction"] },
        { phrase: "Power asymmetry", meaningFa: "عدم تقارن قدرت", matchVariants: ["Power asymmetry", "power asymmetry"] },
        { phrase: "Institutional discourse", meaningFa: "گفتمان نهادی", matchVariants: ["institutional discourse"] },
      ],
      grammarFocusTitleFa: "بینامتنیت (Intertextuality)، موضع‌گیری بلاغی، استعاره‌های مفهومی و معنای ضمنی",
      grammarFocusPointsFa: [
        "Conceptual Metaphors: default operating system, grid of intelligibility, vanishes behind spreadsheets, saws off the very branch on which critique sits",
        "Rhetorical Positioning: 'political trade-offs vanish behind spreadsheets', 'loosens the grip of false inevitability'",
        "Intertextuality: Gramsci (hegemony), Foucault (discursive formation / power-knowledge), Habermasian counter-publics",
      ],
      grammarMiniGuideFa: "استعاره 'saws off the very branch on which critique sits' (بریدن شاخه‌ای که خود نقد روی آن نشسته) بیانگر پارادوکس خودارجاعی در نقدهای رادیکال است—نمونه‌ای عالی از ظرافت بلاغی C2.",
    },
    criticalReading: {
      instructionFa: "خودِ رویکرد نظریه انتقادی را زیر ذره‌بین نقد ببر:",
      questions: [
        {
          questionEn: "Does the author overgeneralize the role of power?",
          guidanceFa: "در پاراگراف ۳ آیا همه «رتبه‌بندی‌ها یا دسته‌بندی‌های پزشکی» صرفاً ارزش‌داوری پنهان‌اند یا بخشی از آن‌ها پایه تجربی واقعی دارند؟",
        },
        {
          questionEn: "Are alternative theoretical frameworks considered?",
          guidanceFa: "در پاراگراف ۵ به عاملیت انسانی و پاراگراف ۶ به واقعیت‌های مادی اشاره شده؛ آیا جایگاه اقتصاد یا زیست‌شناسی کافی است؟",
        },
        {
          questionEn: "What ideological assumptions are embedded in the text?",
          guidanceFa: "انتخاب مثال‌هایی مانند «فقر شهری»، «مؤسسات رتبه‌بندی مالی» و «جنبش‌های کارگری» چه گرایش فکری را نشان می‌دهد؟",
        },
        {
          questionEn: "Does the author apply the same critical standards to opposing positions?",
          guidanceFa: "دقت کن که نویسنده در پاراگراف ۵ شمشیر نقد را به سمت خودِ نظریه انتقادی هم برمی‌گرداند.",
        },
      ],
    },
    retelling: {
      instructionFa: "استدلال مقاله را بدون نگاه کردن به متن بازسازی کن و آن را با یک چارچوب نظری متفاوت (مثلاً تجربه‌گرایی علمی یا لیبرالیسم فردگرا) مقایسه کن.",
      connectors: ["Unlike visible coercion", "Through language and institutions", "Gramsci and Foucault", "However, critical theory itself", "Compared with"],
    },
  },
  {
    id: "c2-5-art-meaning-human-experience",
    level: "C2",
    topicNumber: 5,
    titleEn: "Art, Meaning and the Human Experience",
    titleFa: "هنر، معنا و تجربه انسانی",
    textTypeEn: "Literary Criticism and Aesthetic Philosophy",
    textTypeFa: "نقد ادبی و فلسفه زیبایی‌شناسی",
    durationMinutes: 40,
    targetWordRangeFa: "۷۰۰ تا ۱۰۰۰ کلمه",
    passage: {
      titleEn: "The Open Work: Intention, Ambiguity, and the Poetics of Encounter",
      subtitleEn: "Literary Criticism and Aesthetic Philosophy • CEFR C2",
      paragraphs: [
        "When we stand before an enigmatic painting, listen to an unsettling symphony, or close the final page of a haunting novel, an instinctive question rises to the surface: what did the artist mean? Yet aesthetics has spent more than a century demonstrating that treating an artwork as a coded telegram—to be decoded once and discarded after extracting its 'message'—fundamentally misunderstands how art signifies. Unlike a technical manual or a legal statute, whose success depends on eliminating misunderstanding, a compelling work of art does not merely transmit preexisting information; it stages an encounter. Artistic meaning emerges neither as a sealed deposit buried inside the creator's biography nor as an arbitrary daydream projected by any passerby, but in the charged dialogue between form, cultural memory, and the perceiving consciousness.",
        "This tension crystallizes in the classic debate over artistic intentionality. Biographical critics rightly note that understanding a creator's historical circumstances, craft choices, and stated aims can illuminate allusions that a hurried reader might overlook. Nevertheless, mid-twentieth-century theorists—from W. K. Wimsatt and Monroe Beardsley's critique of the 'intentional fallacy' to Roland Barthes's provocative proclamation of the 'death of the author'—argued persuasively that once a work enters public circulation, it acquires a degree of aesthetic autonomy. A sculptor may set out to celebrate imperial triumph and inadvertently carve an elegy for suffering; a poet's metaphors often outrun their conscious design, resonating with historical ironies the writer could never have foreseen.",
        "Far from representing an artistic flaw, interpretive ambiguity lies at the very core of enduring aesthetic power. Through symbolic representation, ellipses, tonal ironies, and dissonant juxtapositions, great artworks refuse to resolve human experience into tidy moral slogans. A photograph that leaves half a face in shadow, or a novel whose narrator contradicts herself subtly across chapters, invites the audience to inhabit uncertainty rather than flee from it. Because life itself is saturated with competing loyalties, grief intertwined with comedy, and motives only dimly understood, art that preserves ambiguity remains truer to lived reality than didactic propaganda or glossy escapism ever could.",
        "This depth of encounter points to the uniquely phenomenological experience that art affords. To read Chekhov or hear Bach is not merely to inspect propositions from an intellectual distance; it is to undergo a shift in temporal rhythm, sensory attentiveness, and emotional resonance. Crucially, this experiential richness helps distinguish aesthetic value from mere commercial popularity—and, just as importantly, from institutional prestige. A blockbuster spectacle may command immense global audiences by flattering familiar expectations with frictionless formulas, while an obscure gallery installation may earn elite applause solely through insider jargon. Genuine aesthetic vitality resides in neither box-office tally nor snobbish obscurity, but in a work's capacity to reward repeated return—revealing fresh textures as the observer ages and changes.",
        "Still, celebrating interpretive openness introduces an uncomfortable philosophical dilemma: if no single authorial verdict settles meaning, can two mutually contradictory readings both be valid, or does interpretation dissolve into 'anything goes'? Most subtle critics reject both rigid singularism and lawless relativism. An artwork behaves less like an inkblot onto which one may project anything at all, and more like a musical score permitting diverse yet disciplined performances. Just as two concert pianists may bring sharply contrasting tempos and emotional weights to the same Beethoven sonata while faithfully honoring every note on the page, thoughtful readers may uncover opposing ethical emphases within a single novel. Contradictory readings can indeed coexist legitimately when each accounts honestly for the work's internal structure, diction, and formal tensions; by contrast, a reading that ignores textual evidence or distorts basic syntax fails the test of interpretive accountability.",
        "What remains unresolved—and perhaps productively unresolvable—is where the artwork ends and the audience begins. Art does not mirror reality like flat glass; it refracts it like a prism, splitting ordinary moments into wavelengths we had grown too hurried to notice. Every generation returns to the same tragic play, stone courtyard, or nocturne carrying altered anxieties and historical wounds, and discovers latent meanings that earlier listeners could not yet hear. In meeting an ambiguous work halfway, we discover that interpretation is never a cold act of dissection or a contest to claim a single trophy answer. It is a rehearsal in empathy and intellectual humility: learning to stand before something richer than our first certainty, and letting its silences question us back.",
      ],
    },
    preReading: {
      instructionFa: "پیش از خواندن مقاله نقد ادبی و زیبایی‌شناسی، درباره خلق معنا در هنر و نقش ابهام فکر کن:",
      questions: [
        "Is artistic meaning created by the artist or the audience?",
        "Can ambiguity make art more meaningful?",
        "Does art need to reflect reality?",
      ],
      predictionPromptFa: "۵ اصطلاح زیبایی‌شناسی و نقد ادبی که انتظار داری در متن ببینی یادداشت کن:",
      predictionCount: 5,
    },
    firstReading: {
      instructionFa: "مقاله پیشرفته درباره زیبایی‌شناسی، تفسیر هنری و فلسفه هنر را بخوان و به لایه‌های استعاری توجه کن.",
      focusPointsFa: [
        "موضع نویسنده میان نیت هنرمند و آزادی مخاطب را پیدا کن.",
        "تفاوت میان توصیف (Description) و تفسیر (Interpretation) را تشخیص بده.",
        "به استعاره‌ها (تلگراف رمزی، پارتیتور موسیقی، منشور در برابر آینه) و کنایه‌ها توجه کن.",
      ],
    },
    comprehension: {
      instructionFa: "به پنج سؤال زیبایی‌شناختی زیر پاسخ بده:",
      questions: [
        {
          id: "q1",
          questionEn: "How does the author define artistic meaning?",
          sampleAnswerEn: "Not as a coded telegram hidden in the artist's biography or an arbitrary projection, but as an encounter emerging from dialogue between form, cultural memory, and the perceiving consciousness.",
          evidenceQuoteEn: "Artistic meaning emerges neither as a sealed deposit buried inside the creator's biography nor as an arbitrary daydream projected by any passerby, but in the charged dialogue between form, cultural memory, and the perceiving consciousness.",
        },
        {
          id: "q2",
          questionEn: "What is the relationship between intention and interpretation?",
          sampleAnswerEn: "Historical/biographical intention illuminates allusions, yet once public, an artwork gains aesthetic autonomy and its metaphors can surpass the creator's conscious aims.",
          evidenceQuoteEn: "understanding a creator's historical circumstances... can illuminate allusions... once a work enters public circulation, it acquires a degree of aesthetic autonomy. A poet's metaphors often outrun their conscious design.",
        },
        {
          id: "q3",
          questionEn: "Why is ambiguity considered significant?",
          sampleAnswerEn: "Because life itself involves competing loyalties and unresolved tensions, interpretive ambiguity refuses tidy slogans and stays truer to lived reality than propaganda or escapism.",
          evidenceQuoteEn: "Because life itself is saturated with competing loyalties... art that preserves ambiguity remains truer to lived reality than didactic propaganda or glossy escapism ever could.",
        },
        {
          id: "q4",
          questionEn: "How does the author distinguish aesthetic value from popularity?",
          sampleAnswerEn: "Popularity relies on flattering expectations with easy formulas (and prestige can rely on insider jargon), whereas aesthetic value lies in a work's capacity to reward repeated return with fresh textures over time.",
          evidenceQuoteEn: "Genuine aesthetic vitality resides in neither box-office tally nor snobbish obscurity, but in a work's capacity to reward repeated return—revealing fresh textures as the observer ages and changes.",
        },
        {
          id: "q5",
          questionEn: "What philosophical tensions remain unresolved?",
          sampleAnswerEn: "Exactly where the artwork ends and the audience begins, and the ongoing balance between disciplined textual accountability and multiple valid, even competing, interpretations.",
          evidenceQuoteEn: "What remains unresolved—and perhaps productively unresolvable—is where the artwork ends and the audience begins.",
        },
      ],
      extraTaskFa: "سه استعاره کلیدی مقاله (coded telegram، musical score، prism vs. flat glass) را توضیح بده که هرکدام چه نظریه‌ای را بیان می‌کنند.",
      extraTaskSampleEn: "1) Coded telegram: rejects simplistic single-message decoding. 2) Musical score: defends plural yet disciplined interpretations grounded in the work's structure. 3) Prism vs. flat glass: art refracts and deepens perception of reality rather than mechanically copying it.",
    },
    vocabulary: {
      instructionFa: "پنج اصطلاح فلسفه هنر و نقد ادبی را بررسی کن و جمله بساز.",
      items: [
        { phrase: "Aesthetic autonomy", meaningFa: "استقلال زیبایی‌شناختی", matchVariants: ["aesthetic autonomy"] },
        { phrase: "Interpretive ambiguity", meaningFa: "ابهام تفسیری", matchVariants: ["interpretive ambiguity"] },
        { phrase: "Artistic intentionality", meaningFa: "قصد و نیت هنری", matchVariants: ["artistic intentionality"] },
        { phrase: "Phenomenological experience", meaningFa: "تجربه پدیدارشناختی", matchVariants: ["phenomenological experience"] },
        { phrase: "Symbolic representation", meaningFa: "بازنمایی نمادین", matchVariants: ["symbolic representation"] },
      ],
      grammarFocusTitleFa: "زبان مجازی (Figurative Language)، نمادپردازی، ظرافت سبکی و انعطاف‌پذیری تفسیری",
      grammarFocusPointsFa: [
        "Figurative Language & Similes: coded telegram, inkblot vs. musical score, flat glass vs. prism, silences question us back",
        "Stylistic Nuance & Rhythm: triadic phrasing ('form, cultural memory, and the perceiving consciousness'), balanced antithesis ('neither box-office tally nor snobbish obscurity')",
        "Intertextual Critical Canon: Wimsatt & Beardsley (intentional fallacy), Roland Barthes (death of the author), Umberto Eco ('The Open Work' in title)",
      ],
      grammarMiniGuideFa: "عنوان مقاله ('The Open Work') خود ارجاعی مستقیم به اثر کلاسیک اومبرتو اکو است. در سطح C2 تشخیص هم‌زمان سبک شاعرانه نثر و ارجاعات انتقادی پنهان در متن اهمیت حیاتی دارد.",
    },
    criticalReading: {
      instructionFa: "مبانی فلسفی مقاله را با نگاه انتقادی تحلیل کن:",
      questions: [
        {
          questionEn: "Does the author privilege intention over interpretation?",
          guidanceFa: "بررسی کن که نویسنده به نفع «استقلال اثر و گفت‌وگو با مخاطب» موضع گرفته یا نیت مؤلف را برتر دانسته است.",
        },
        {
          questionEn: "Can two contradictory interpretations both be valid?",
          guidanceFa: "در پاراگراف ۵ استعاره «پارتیتور موسیقی» چقدر پاسخ قانع‌کننده‌ای به تعارض دو تفسیر کاملاً متضاد می‌دهد؟",
        },
        {
          questionEn: "Does the author distinguish artistic quality from cultural prestige?",
          guidanceFa: "در پاراگراف ۴ به 'insider jargon' و 'snobbish obscurity' اشاره شده؛ آیا معیار «ارزش بازگشت مکرر» خودش در طول زمان ثابت است؟",
        },
        {
          questionEn: "What alternative reading is possible?",
          guidanceFa: "مثلاً نقدی که بگوید هنر سیاسی یا مذهبیِ کاملاً صریح و بی‌ابهام هم می‌تواند ارزش زیبایی‌شناختی فوق‌العاده‌ای داشته باشد.",
        },
      ],
    },
    retelling: {
      instructionFa: "یک اثر هنری (فیلم، شعر، رمان یا نقاشی) را بدون نگاه کردن به متن از دو منظر متفاوت تفسیر کن و بر اساس منطق مقاله توضیح بده چرا یک اثر می‌تواند بیش از یک معنای معتبر داشته باشد.",
      connectors: ["Rather than a coded message", "From one perspective", "Conversely, a second reading", "Like a musical score", "Ultimately"],
    },
  },
];
