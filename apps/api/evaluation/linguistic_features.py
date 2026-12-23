"""
Layer 1: Deterministic Linguistic, Syntactic, CEFR Lexical, Persian-L1 & Anti-Gaming Engine.
Zero external dependencies, <10ms latency, un-gameable objective baseline signals.
"""

from __future__ import annotations

import math
import re
from dataclasses import dataclass, field
from typing import Any

# Expanded Academic & C1/C2 Lexical Bank
ACADEMIC_WORD_LIST: set[str] = {
    "accommodate", "accumulate", "acquire", "adequate", "adjacent", "advocate", "aggregate", "allocate",
    "alternative", "ambiguous", "amend", "analogy", "anticipate", "apparent", "append", "appreciate",
    "arbitrary", "aspect", "assemble", "assess", "assign", "assist", "assume", "assure", "attain",
    "attribute", "automate", "available", "aware", "behalf", "benefit", "bias", "brief", "bulk",
    "capable", "capacity", "category", "cease", "challenge", "channel", "cite", "clarify", "clause",
    "coherent", "coincide", "collapse", "commence", "commission", "commit", "commodity", "compatible",
    "compensate", "compile", "complement", "complex", "component", "compound", "comprehensive", "comprise",
    "compute", "conceive", "conclude", "concurrent", "conduct", "confer", "confine", "conform", "consent",
    "consequent", "considerable", "consist", "constant", "constitute", "constrain", "construct", "consult",
    "consume", "contact", "contemporary", "context", "contract", "contradict", "contrary", "contrast",
    "contribute", "controversy", "convene", "converse", "convert", "convince", "cooperate", "coordinate",
    "core", "corporate", "correspond", "crucial", "currency", "cycle", "data", "debate", "decade",
    "decline", "deduce", "define", "definite", "demonstrate", "denote", "deny", "depress", "derive",
    "design", "despite", "detect", "deviate", "device", "devote", "differentiate", "dimension", "diminish",
    "discrete", "discriminate", "displace", "display", "dispose", "distinct", "distort", "distribute",
    "diverse", "document", "domain", "domestic", "dominate", "draft", "drama", "duration", "dynamic",
    "economy", "eliminate", "emerge", "emphasis", "empirical", "enable", "encounter", "energy", "enforce",
    "enhance", "enormous", "ensure", "entity", "environment", "equate", "equip", "equivalent", "erode",
    "establish", "estate", "estimate", "ethic", "ethnic", "evaluate", "eventual", "evident",
    "evolve", "exceed", "exclude", "exhibit", "expand", "expert", "explicit", "exploit", "export", "expose",
    "external", "extract", "facilitate", "factor", "feature", "federal", "finite", "flexible", "fluctuate",
    "focus", "format", "formula", "forthcoming", "foundation", "framework", "function", "fundamental",
    "furthermore", "gender", "generate", "generation", "globe", "goal", "grade", "grant", "guarantee",
    "guideline", "hence", "hierarchy", "highlight", "hypothesis", "identical", "identify", "ideology",
    "ignorance", "illustrate", "immigrate", "impact", "implement", "implicate", "implicit", "imply",
    "impose", "incentive", "incidence", "incline", "income", "incorporate", "index", "indicate",
    "individual", "induce", "inevitable", "infer", "infrastructure", "inherent", "inhibit", "initial",
    "initiate", "innovate", "input", "insight", "inspect", "instance", "institute", "instruct",
    "integral", "integrate", "integrity", "intelligence", "intense", "interact", "intermediate",
    "internal", "interpret", "interval", "intervene", "intrinsic", "invest", "investigate", "invoke",
    "involve", "isolate", "issue", "justify", "labor", "layer", "lecture", "legal", "legislate",
    "levy", "liberal", "likewise", "locate", "logic", "maintain", "major", "manipulate", "margin",
    "mature", "maximise", "maximize", "mechanism", "media", "mediate", "medical", "medium", "mental",
    "method", "migrate", "minimal", "minimise", "minimize", "minimum", "ministry", "minor", "mode",
    "modify", "monitor", "motive", "mutual", "negate", "network", "neutral", "nevertheless",
    "nonetheless", "norm", "notion", "nuclear", "objective", "obtain", "obvious", "occupy", "occur",
    "offset", "ongoing", "option", "orient", "outcome", "output", "overall", "overlap", "overseas",
    "paradigm", "paragraph", "parallel", "parameter", "participate", "passive", "perceive", "percent",
    "period", "persist", "perspective", "phase", "phenomenon", "philosophy", "physical", "policy",
    "portion", "pose", "positive", "potential", "practitioner", "precede", "precise", "predict",
    "predominant", "preliminary", "presume", "previous", "primary", "prime", "principal", "principle",
    "prior", "priority", "proceed", "process", "professional", "prohibit", "project", "promote",
    "proportion", "prospect", "protocol", "psychology", "publication", "publish", "purchase", "pursue",
    "qualitative", "radical", "random", "range", "ratio", "rational", "react", "recover", "refine",
    "regime", "region", "register", "regulate", "reinforce", "reject", "release", "relevant",
    "reluctance", "rely", "remove", "require", "research", "reside", "resolve", "resource", "respond",
    "restore", "restrain", "restrict", "retain", "reveal", "revenue", "reverse", "revise", "revolution",
    "rigid", "role", "route", "scenario", "schedule", "scheme", "scope", "section", "sector", "secure",
    "seek", "select", "sequence", "series", "shift", "significant", "similar", "simulate", "sole",
    "somewhat", "source", "specific", "specify", "sphere", "stable", "statistic", "status",
    "straightforward", "strategy", "stress", "structure", "style", "submit", "subordinate", "subsequent",
    "subsidy", "substitute", "successor", "sufficient", "summary", "supplement", "survey", "survive",
    "suspend", "sustain", "symbol", "target", "technical", "technique", "technology", "temporary",
    "terminate", "theme", "theory", "thereby", "thesis", "topic", "trace", "tradition", "transfer",
    "transform", "transit", "transmit", "transport", "trend", "trigger", "ultimate", "undergo",
    "underlie", "undertake", "uniform", "unify", "unique", "utilise", "utilize", "valid", "vary",
    "vehicle", "version", "via", "violate", "virtual", "visible", "vision", "visual", "volume",
    "voluntary", "welfare", "whereas", "whereby", "widespread",
    # High-band C1/C2 additions
    "unprecedented", "mitigate", "exacerbate", "alleviate", "ubiquitous", "ramifications",
    "interpersonal", "pedagogical", "autonomy", "autonomous", "overshadow", "supersede",
    "foster", "fostering", "bolster", "undermine", "undermines", "erodes", "nuanced",
    "trajectory", "proponents", "skeptics", "advocates", "resilience", "empathetic",
    "indispensable", "catalyst", "detrimental", "paramount", "pragmatic", "disparity",
    "sustainability", "prosperity", "manifest", "repercussions", "counterproductive",
}

VAGUE_INFORMAL_WORDS: set[str] = {
    "good", "bad", "nice", "big", "small", "thing", "things", "stuff", "very", "really",
    "super", "cool", "awesome", "horrible", "lots", "gonna", "wanna", "kinda", "sorta",
}

COHESIVE_CONNECTORS: list[str] = [
    "furthermore", "moreover", "in addition", "additionally", "on the other hand",
    "in contrast", "conversely", "however", "nevertheless", "nonetheless",
    "consequently", "as a result", "therefore", "thus", "hence", "accordingly",
    "for instance", "for example", "specifically", "in particular", "to illustrate",
    "in conclusion", "to summarize", "overall", "in summary", "to conclude",
    "on the one hand", "in spite of", "despite this", "meanwhile", "similarly",
    "likewise", "by contrast", "notwithstanding", "ultimately",
]

SPOKEN_DISCOURSE_MARKERS: list[str] = [
    "well", "actually", "to be honest", "frankly speaking", "as a matter of fact",
    "on the one hand", "on the other hand", "for instance", "for example",
    "in particular", "specifically", "furthermore", "moreover", "in addition",
    "conversely", "nevertheless", "to put it another way", "on the whole",
    "speaking of which", "in terms of", "as far as i am concerned", "from my perspective",
    "to tell you the truth", "generally speaking", "by and large", "that being said",
]

SPOKEN_IDIOMATIC_COLLOCATIONS: list[str] = [
    "broaden horizons", "hands-on experience", "in the long run", "pros and cons",
    "state-of-the-art", "vital role", "play a crucial role", "pave the way",
    "standpoint", "stepping stone", "double-edged sword", "matter of opinion",
    "food for thought", "strike a balance", "second to none", "leap of faith",
    "silver lining", "cutting-edge", "game changer", "peace of mind",
    "out of my comfort zone", "take for granted", "keep up with", "make ends meet",
]

HESITATION_MARKERS: list[str] = [
    "um", "uh", "er", "ah", "hmm", "like", "you know", "i mean", "sort of", "kind of",
]

# 48 Expanded Persian-L1 Transfer, Grammar, Collocation, and Style Rules
PERSIAN_L1_AND_GRAMMAR_RULES: list[dict[str, Any]] = [
    # --- Preposition Transfer Errors (Persian L1 -> English) ---
    {
        "id": "err_prep_discuss",
        "pattern": r"\bdiscuss(?:es|ed|ing)?\s+about\b",
        "category": "grammar",
        "mistake_tag": "preposition_unnecessary",
        "snippet": "discuss about",
        "suggestion": "discuss",
        "explanation_en": "'Discuss' is transitive and takes a direct object without 'about'.",
        "explanation_fa": "فعل discuss متعدی است و نیازی به حرف اضافه about ندارد (تداخل فارسی «درباره چیزی بحث کردن»).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_explain_me",
        "pattern": r"\bexplain(?:s|ed|ing)?\s+(me|him|her|us|them)\b",
        "category": "grammar",
        "mistake_tag": "preposition_missing",
        "snippet": "explain me/him",
        "suggestion": "explain to me/him",
        "explanation_en": "Use 'explain to someone' rather than 'explain someone'.",
        "explanation_fa": "پس از فعل explain پیش از شخص، حتماً باید از حرف اضافه to استفاده شود (explain to me).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_married_with",
        "pattern": r"\bmarried\s+with\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "married with",
        "suggestion": "married to",
        "explanation_en": "Use 'married to' (not 'married with') when naming a spouse.",
        "explanation_fa": "حرف اضافه صحیح برای صفت married در انگلیسی to است (married to) نه with.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_depend_to",
        "pattern": r"\bdepend(?:s|ed|ing)?\s+(to|from)\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "depend to/from",
        "suggestion": "depend on",
        "explanation_en": "'Depend' always collocates with 'on' (or 'upon'), never 'to'.",
        "explanation_fa": "فعل depend با حرف اضافه on می‌آید (depend on)، نه to (تداخل فارسی «وابسته به»).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_good_in",
        "pattern": r"\b(?:good|bad|excellent|terrible)\s+in\s+(?:math|english|speaking|writing|sports|cooking|music|playing|studying)\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "good/bad in",
        "suggestion": "good/bad at",
        "explanation_en": "Use 'good at / bad at' for skills and activities.",
        "explanation_fa": "برای مهارت‌ها و فعالیت‌ها از good at / bad at استفاده می‌شود نه good in.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_interested_about",
        "pattern": r"\binterested\s+(about|to)\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "interested about/to",
        "suggestion": "interested in",
        "explanation_en": "Use 'interested in + noun/gerund'.",
        "explanation_fa": "حرف اضافه صفت interested، واژه in است (interested in).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_go_to_home",
        "pattern": r"\b(?:go|goes|went|going|come|came|return|returned)\s+to\s+home\b",
        "category": "grammar",
        "mistake_tag": "preposition_unnecessary",
        "snippet": "go to home",
        "suggestion": "go home",
        "explanation_en": "'Home' acts as an adverb of direction; omit 'to' ('go home').",
        "explanation_fa": "پیش از home با افعال حرکتی (go/come) حرف اضافه to به کار نمی‌رود (go home).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_arrive_to",
        "pattern": r"\barrive(?:s|d|ing)?\s+to\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "arrive to",
        "suggestion": "arrive at / arrive in",
        "explanation_en": "Use 'arrive in' (cities/countries) or 'arrive at' (specific places), never 'arrive to'.",
        "explanation_fa": "فعل arrive با in (برای شهر و کشور) یا at (برای مکان مشخص) می‌آید، نه to.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_listen_music",
        "pattern": r"\blisten(?:s|ed|ing)?\s+(?:music|podcasts|radio|him|her|me|them|teachers?)\b",
        "category": "grammar",
        "mistake_tag": "preposition_missing",
        "snippet": "listen music/him",
        "suggestion": "listen to music/him",
        "explanation_en": "'Listen' requires the preposition 'to' before an object.",
        "explanation_fa": "فعل listen پیش از مفعول حتماً به حرف اضافه to نیاز دارد (listen to music).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_enter_to",
        "pattern": r"\benter(?:s|ed|ing)?\s+(?:to|into)\s+(?:the\s+)?(?:room|class|university|school|building|house|office)\b",
        "category": "grammar",
        "mistake_tag": "preposition_unnecessary",
        "snippet": "enter to/into",
        "suggestion": "enter",
        "explanation_en": "Use 'enter + place' directly without 'to' or 'into' for physical entry.",
        "explanation_fa": "برای ورود به یک مکان فیزیکی، فعل enter بدون حرف اضافه to/into به کار می‌رود.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_emphasize_on",
        "pattern": r"\bemphasi[sz](?:e|es|ed|ing)\s+on\b",
        "category": "grammar",
        "mistake_tag": "preposition_unnecessary",
        "snippet": "emphasize on",
        "suggestion": "emphasize / put emphasis on",
        "explanation_en": "The verb 'emphasize' takes a direct object without 'on' (only the noun 'emphasis' takes 'on').",
        "explanation_fa": "فعل emphasize حرف اضافه on نمی‌گیرد (یا بنویسید emphasize X یا put emphasis on X).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_contact_with",
        "pattern": r"\bcontact(?:s|ed|ing)?\s+with\s+(?:me|him|her|us|them|the|a|my|your)\b",
        "category": "grammar",
        "mistake_tag": "preposition_unnecessary",
        "snippet": "contact with",
        "suggestion": "contact / get in contact with",
        "explanation_en": "As a verb, 'contact' does not take 'with' ('contact us', not 'contact with us').",
        "explanation_fa": "فعل contact بدون حرف اضافه with می‌آید (contact me نه contact with me).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_effect_in",
        "pattern": r"\b(?:have|has|had)\s+(?:a\s+)?(?:big|huge|great|positive|negative|significant)?\s*(?:effect|impact|influence)\s+in\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "effect/impact in",
        "suggestion": "effect/impact on",
        "explanation_en": "'Effect', 'impact', and 'influence' collocate with 'on', not 'in'.",
        "explanation_fa": "کلمات effect، impact و influence با حرف اضافه on همنشین می‌شوند (impact on).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_participate_to",
        "pattern": r"\bparticipate(?:s|d)?\s+to\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "participate to",
        "suggestion": "participate in",
        "explanation_en": "Use 'participate in', not 'participate to'.",
        "explanation_fa": "فعل participate با حرف اضافه in به کار می‌رود (participate in).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_similar_with",
        "pattern": r"\bsimilar\s+with\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "similar with",
        "suggestion": "similar to",
        "explanation_en": "Use 'similar to', not 'similar with'.",
        "explanation_fa": "حرف اضافه صفت similar، واژه to است (similar to).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_different_of",
        "pattern": r"\bdifferent\s+(?:of|with)\b",
        "category": "grammar",
        "mistake_tag": "preposition_wrong",
        "snippet": "different of/with",
        "suggestion": "different from",
        "explanation_en": "Use 'different from' (or 'different than' in US English), not 'different of/with'.",
        "explanation_fa": "حرف اضافه استاندارد صفت different، واژه from است (different from).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Verb Form / Auxiliary / Modal Errors ---
    {
        "id": "err_agree_verb",
        "pattern": r"\b(?:i\s+am|we\s+are|they\s+are|he\s+is|she\s+is|you\s+are)\s+(?:strongly\s+|totally\s+|completely\s+)?agree\b",
        "category": "grammar",
        "mistake_tag": "verb_form_confusion",
        "snippet": "am/is/are agree",
        "suggestion": "agree",
        "explanation_en": "'Agree' is a main verb, not an adjective. Say 'I agree', not 'I am agree'.",
        "explanation_fa": "کلمه agree فعل است نه صفت؛ بنابراین با am/is/are نمی‌آید (بگویید I agree).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_is_depend",
        "pattern": r"\b(?:it\s+is|this\s+is|that\s+is)\s+depend(?:s)?\b",
        "category": "grammar",
        "mistake_tag": "verb_form_confusion",
        "snippet": "it is depend",
        "suggestion": "it depends",
        "explanation_en": "'Depend' is an active verb. Say 'it depends', not 'it is depend'.",
        "explanation_fa": "عبارت صحیح «it depends» است و نباید از فعل is پیش از depend استفاده کرد.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_is_happen",
        "pattern": r"\b(?:it|this|that|something|anything)\s+(?:is|was)\s+happen(?:ed)?\b",
        "category": "grammar",
        "mistake_tag": "voice_error",
        "snippet": "is/was happened",
        "suggestion": "happens / happened",
        "explanation_en": "'Happen' is intransitive and cannot be used in passive voice ('it happened', not 'it was happened').",
        "explanation_fa": "فعل happen لازم است و هرگز به‌صورت مجهول (was happened) به کار نمی‌رود؛ بگویید it happened.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_modal_to",
        "pattern": r"\b(?:must|should|can|could|may|might|will|would)\s+to\s+[a-z]+\b",
        "category": "grammar",
        "mistake_tag": "modal_infinitive_error",
        "snippet": "must/should/can to + verb",
        "suggestion": "modal + base verb (without 'to')",
        "explanation_en": "Modal verbs are followed directly by the bare infinitive without 'to' (e.g., 'must go', not 'must to go').",
        "explanation_fa": "بعد از افعال وجهی (can/must/should/will) هرگز حرف اضافه to نمی‌آید و فعل ساده می‌آید.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_can_able",
        "pattern": r"\bcan\s+able\s+to\b",
        "category": "grammar",
        "mistake_tag": "redundant_modal",
        "snippet": "can able to",
        "suggestion": "can / be able to",
        "explanation_en": "Avoid combining 'can' and 'able to'; use either 'can' or 'be able to'.",
        "explanation_fa": "استفاده هم‌زمان از can و able to نادرست است؛ فقط یکی را به کار ببرید.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_did_past",
        "pattern": r"\b(?:did|didn't|did\s+not)\s+(?:went|came|saw|ate|took|made|got|gave|bought|had|knew|thought|spoke|wrote|ran|felt|found)\b",
        "category": "grammar",
        "mistake_tag": "double_past_tense",
        "snippet": "did + past verb",
        "suggestion": "did + base verb",
        "explanation_en": "After 'did / didn't', always use the base form of the verb (e.g., 'didn't go', not 'didn't went').",
        "explanation_fa": "پس از did و didn't، فعل اصلی باید به شکل ساده بیاید نه گذشته (مثلاً didn't go).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_for_to_verb",
        "pattern": r"\bfor\s+to\s+[a-z]+\b",
        "category": "grammar",
        "mistake_tag": "infinitive_purpose",
        "snippet": "for to + verb",
        "suggestion": "to + verb / in order to + verb",
        "explanation_en": "Express purpose with 'to + verb' or 'for + verb-ing', never 'for to + verb'.",
        "explanation_fa": "برای بیان هدف از «to + فعل ساده» یا «for + فعل ingدار» استفاده کنید، نه for to.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Subject-Verb Agreement & Number ---
    {
        "id": "l1_he_she_dont",
        "pattern": r"\b(?:he|she|it)\s+don't\b",
        "category": "grammar",
        "mistake_tag": "subject_verb_agreement",
        "snippet": "he/she/it don't",
        "suggestion": "he/she/it doesn't (or does not)",
        "explanation_en": "Third-person singular subjects require 'does not / doesn't'.",
        "explanation_fa": "برای سوم شخص مفرد (he/she/it) باید از does not / doesn't استفاده کرد نه don't.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_he_she_have",
        "pattern": r"\b(?:he|she|it)\s+have\b",
        "category": "grammar",
        "mistake_tag": "subject_verb_agreement",
        "snippet": "he/she/it have",
        "suggestion": "he/she/it has",
        "explanation_en": "Third-person singular takes 'has', not 'have'.",
        "explanation_fa": "برای فاعل سوم شخص مفرد (he/she/it) فعل has به کار می‌رود نه have.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_people_is",
        "pattern": r"\bpeople\s+(?:is|was|has)\b",
        "category": "grammar",
        "mistake_tag": "subject_verb_agreement",
        "snippet": "people is/was/has",
        "suggestion": "people are/were/have",
        "explanation_en": "'People' is plural and requires plural verbs ('people are', 'people have').",
        "explanation_fa": "کلمه people جمع است و همیشه با فعل جمع (are/were/have) می‌آید.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_everyone_are",
        "pattern": r"\b(?:everyone|everybody|someone|somebody|nobody|no\s+one)\s+(?:are|were|have)\b",
        "category": "grammar",
        "mistake_tag": "subject_verb_agreement",
        "snippet": "everyone are/have",
        "suggestion": "everyone is/has",
        "explanation_en": "Indefinite pronouns like 'everyone' are grammatically singular ('everyone is').",
        "explanation_fa": "ضمایر نامعین مانند everyone و somebody از نظر گرامری مفرد هستند و فعل مفرد (is/has) می‌گیرند.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_there_is_many",
        "pattern": r"\bthere\s+(?:is|was)\s+(?:many|several|numerous|a\s+lot\s+of|lots\s+of|two|three|four|five)\b",
        "category": "grammar",
        "mistake_tag": "subject_verb_agreement",
        "snippet": "there is many/several",
        "suggestion": "there are many/several",
        "explanation_en": "Use 'there are / there were' before plural nouns.",
        "explanation_fa": "پیش از اسم‌های جمع باید از there are / there were استفاده شود نه there is.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_one_of_singular",
        "pattern": r"\bone\s+of\s+the\s+(?:most\s+[a-z]+\s+)?(problem|reason|issue|factor|student|person|thing|benefit|advantage|country|city|way|challenge)\b",
        "category": "grammar",
        "mistake_tag": "plural_missing",
        "snippet": "one of the + singular noun",
        "suggestion": "one of the + plural noun",
        "explanation_en": "'One of the' must always be followed by a plural noun (e.g., 'one of the main reasons').",
        "explanation_fa": "پس از ساختار «one of the» همیشه باید اسم جمع بیاید (مثلاً one of the main reasons).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_much_countable",
        "pattern": r"\bmuch\s+(?:people|students|friends|books|problems|reasons|things|cars|cities|countries|years|days)\b",
        "category": "grammar",
        "mistake_tag": "quantifier_error",
        "snippet": "much + countable plural",
        "suggestion": "many + countable plural",
        "explanation_en": "Use 'many' with countable plural nouns; 'much' is only for uncountable nouns.",
        "explanation_fa": "برای اسم‌های قابل شمارش جمع از many استفاده می‌شود نه much.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Uncountable Nouns Pluralized (Very Common in Persian L1) ---
    {
        "id": "l1_uncountable_plurals",
        "pattern": r"\b(informations|advices|equipments|furnitures|homeworks|knowledges|softwares|evidences|researches|staffs|luggages|baggages)\b",
        "category": "grammar",
        "mistake_tag": "uncountable_plural",
        "snippet": "informations / advices / equipments",
        "suggestion": "information / advice / equipment (uncountable)",
        "explanation_en": "These nouns are uncountable in English and never take '-s' (use 'pieces of advice / information').",
        "explanation_fa": "این اسم‌ها در انگلیسی غیرقابل‌شمارش هستند و علامت جمع s نمی‌گیرند (مثلاً information نه informations).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Double Comparative / Superlative ---
    {
        "id": "l1_double_comparative",
        "pattern": r"\b(?:more\s+(?:better|worse|easier|harder|faster|bigger|smaller|cheaper|stronger|older|higher)|most\s+(?:best|worst|biggest|easiest|highest|fastest|tallest))\b",
        "category": "grammar",
        "mistake_tag": "double_comparative",
        "snippet": "more better / most best",
        "suggestion": "much better / the best",
        "explanation_en": "Avoid double comparatives/superlatives; say 'much better' instead of 'more better'.",
        "explanation_fa": "از دو صفت تفضیلی یا عالی هم‌زمان (مثل more better) خودداری کنید؛ بگویید much better.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Resumptive Pronoun / Double Subject (Classic Persian L1 Transfer) ---
    {
        "id": "l1_resumptive_pronoun",
        "pattern": r"\b(?:people|students|children|workers|teachers)\s+(?:who|that)\s+they\b",
        "category": "grammar",
        "mistake_tag": "resumptive_pronoun",
        "snippet": "people who they",
        "suggestion": "people who",
        "explanation_en": "Do not repeat the subject pronoun after 'who/that' (Persian L1 transfer of 'کسانی که آن‌ها').",
        "explanation_fa": "پس از ضمیر موصولی who/that ضمیر فاعلی they را تکرار نکنید (تداخل فارسی «افرادی که آن‌ها»).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Collocations & Lexical Transfer ---
    {
        "id": "l1_make_research",
        "pattern": r"\b(?:make|makes|made|making)\s+(?:a\s+)?research\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "make research",
        "suggestion": "conduct research / carry out research",
        "explanation_en": "'Research' collocates with 'conduct', 'carry out', or 'do', not 'make'.",
        "explanation_fa": "کلمه research با افعال conduct یا carry out همنشین می‌شود نه make.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_do_mistake",
        "pattern": r"\b(?:do|does|did|doing)\s+(?:a\s+|many\s+|some\s+)?mistakes?\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "do a mistake",
        "suggestion": "make a mistake",
        "explanation_en": "'Mistake' collocates with 'make', not 'do'.",
        "explanation_fa": "همنشینی درست در انگلیسی make a mistake است نه do a mistake.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_say_truth_lie",
        "pattern": r"\b(?:say|says|said|saying)\s+(?:a\s+)?lie\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "say a lie",
        "suggestion": "tell a lie",
        "explanation_en": "Use 'tell a lie / tell the truth', not 'say a lie'.",
        "explanation_fa": "عبارت طبیعی در انگلیسی tell a lie است نه say a lie.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_open_light",
        "pattern": r"\b(?:open|close)\s+the\s+(?:light|tv|television|computer|phone|radio)\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "open/close the light/TV",
        "suggestion": "turn on / turn off the light/TV",
        "explanation_en": "Use 'turn on / turn off' for electrical devices, not 'open/close'.",
        "explanation_fa": "برای وسایل برقی از turn on / turn off استفاده می‌شود نه open/close.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_take_decision_wrong",
        "pattern": r"\b(?:do|does|did)\s+(?:a\s+)?decisions?\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "do a decision",
        "suggestion": "make a decision",
        "explanation_en": "'Decision' collocates with 'make' (or 'reach'), not 'do'.",
        "explanation_fa": "همنشینی صحیح make a decision است نه do a decision.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_pass_time_wrong",
        "pattern": r"\b(?:give|gave)\s+(?:an\s+|the\s+|my\s+)?exam\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "give an exam",
        "suggestion": "take / sit an exam",
        "explanation_en": "Students 'take' or 'sit' an exam; teachers 'give' an exam (Persian L1 transfer of 'امتحان دادن').",
        "explanation_fa": "دانشجو امتحان را take یا sit می‌کند؛ عبارت give an exam به معنی طرح امتحان توسط استاد است (تداخل «امتحان دادن»).",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_eat_medicine",
        "pattern": r"\b(?:eat|ate|eating|drink|drank)\s+(?:my\s+|some\s+|the\s+)?(?:medicine|pill|pills|tablet|tablets)\b",
        "category": "lexical",
        "mistake_tag": "collocation_error",
        "snippet": "eat medicine",
        "suggestion": "take medicine",
        "explanation_en": "Use 'take medicine/pills', never 'eat medicine' (Persian L1 transfer of 'دارو خوردن').",
        "explanation_fa": "برای مصرف دارو همیشه از فعل take استفاده می‌شود (take medicine) نه eat.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_years_old_has",
        "pattern": r"\bi\s+have\s+\d+\s+years\s+old\b",
        "category": "grammar",
        "mistake_tag": "verb_form_confusion",
        "snippet": "I have X years old",
        "suggestion": "I am X years old",
        "explanation_en": "Use 'to be' for age in English ('I am 25 years old'), not 'have'.",
        "explanation_fa": "برای بیان سن در انگلیسی از فعل to be استفاده می‌شود (I am 25 years old) نه have.",
        "is_style_only": False,
        "modes": ("writing", "speaking"),
    },
    # --- Redundancies / Tautologies ---
    {
        "id": "l1_opinion_think",
        "pattern": r"\bin\s+my\s+opinion\s*,?\s*i\s+think\b",
        "category": "cohesion",
        "mistake_tag": "tautology",
        "snippet": "in my opinion, I think",
        "suggestion": "in my opinion, ... OR I believe ...",
        "explanation_en": "Avoid tautology: 'in my opinion' and 'I think' convey the same meaning.",
        "explanation_fa": "تکرار حشوآمیز: عبارت‌های in my opinion و I think یک معنی دارند؛ فقط یکی را به کار ببرید.",
        "is_style_only": True,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_return_back",
        "pattern": r"\b(?:return|returned|returning)\s+back\b",
        "category": "lexical",
        "mistake_tag": "redundancy",
        "snippet": "return back",
        "suggestion": "return / go back",
        "explanation_en": "'Return' already means 'go back', so 'back' is redundant.",
        "explanation_fa": "فعل return خود به معنای بازگشتن است؛ نیازی به کلمه back ندارد.",
        "is_style_only": True,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "l1_repeat_again",
        "pattern": r"\brepeat(?:ed|ing)?\s+again\b",
        "category": "lexical",
        "mistake_tag": "redundancy",
        "snippet": "repeat again",
        "suggestion": "repeat",
        "explanation_en": "'Repeat' already implies 'again'; drop 'again'.",
        "explanation_fa": "فعل repeat به معنای تکرار کردن است و همراهی آن با again حشو است.",
        "is_style_only": True,
        "modes": ("writing", "speaking"),
    },
    # --- Academic Writing Register & Style ---
    {
        "id": "writing_contractions",
        "pattern": r"\b(?:don't|can't|won't|isn't|aren't|doesn't|it's|they're|we're|i'm|couldn't|wouldn't|shouldn't|haven't|hasn't)\b",
        "category": "grammar",
        "mistake_tag": "informal_contraction",
        "snippet": "informal contraction (e.g. don't, can't)",
        "suggestion": "do not / cannot / will not / is not",
        "explanation_en": "Academic IELTS writing requires full non-contracted forms.",
        "explanation_fa": "در رایتینگ آکادمیک آیلتس باید شکل کامل افعال (مانند cannot و do not) بدون مخفف نوشته شود.",
        "is_style_only": True,
        "modes": ("writing",),
    },
    {
        "id": "writing_informal_quantifiers",
        "pattern": r"\b(?:a\s+lot\s+of|lots\s+of|kids|stuff|gonna|wanna)\b",
        "category": "lexical",
        "mistake_tag": "informal_register",
        "snippet": "a lot of / kids / stuff",
        "suggestion": "numerous / a substantial number of / children / aspects",
        "explanation_en": "Upgrade informal wording to academic register in formal essays.",
        "explanation_fa": "در رایتینگ رسمی، جایگزینی واژگان محاوره‌ای مثل a lot of یا kids با numerous و children نمره واژگان را بالا می‌برد.",
        "is_style_only": True,
        "modes": ("writing",),
    },
    {
        "id": "style_lexical_precision",
        "pattern": r"\bvery\s+(?:good|bad|big|small|important|nice|interesting)\b",
        "category": "style",
        "mistake_tag": "vague_intensifier",
        "snippet": "very good / very bad / very big",
        "suggestion": "beneficial / detrimental / substantial / crucial",
        "explanation_en": "Replace 'very + basic adjective' with a precise C1 adjective.",
        "explanation_fa": "به‌جای ترکیب ساده «very + صفت پایه» از صفات دقیق‌تر مانند crucial، substantial یا detrimental استفاده کنید.",
        "is_style_only": True,
        "modes": ("writing", "speaking"),
    },
    {
        "id": "writing_spelling_common",
        "pattern": r"\b(recieve|seperate|definately|occured|goverment|enviroment|arguement|untill|wich|becuase|beleive|diffrent|importent|tecnology|experiance)\b",
        "category": "lexical",
        "mistake_tag": "spelling_error",
        "snippet": "spelling mistake",
        "suggestion": "receive / separate / definitely / government / environment / technology",
        "explanation_en": "High-frequency spelling error detected; proofread carefully to protect Lexical Resource.",
        "explanation_fa": "غلط املایی رایج در متن مشاهده شد؛ اصلاح املای واژگان برای حفظ نمره واژگان (LR) ضروری است.",
        "is_style_only": False,
        "modes": ("writing",),
    },
]

PERSIAN_PHONOLOGICAL_PATTERNS: list[dict[str, Any]] = [
    {
        "sound": "/w/ vs /v/",
        "regex": r"\b(w[a-z]{2,})\b",
        "title_fa": "تمایز واج‌های /w/ و /v/",
        "guidance_fa": "زبان فارسی فاقد صدای نیمه‌مصوت /w/ است و گویشوران فارسی تمایل دارند آن را با /v/ جایگزین کنند. در ادای واژگانی چون world، with و work، لب‌ها باید کاملاً گرد شده و دندان‌ها هیچ‌گونه تماسی با لب پایین نداشته باشند.",
    },
    {
        "sound": "/θ/ vs /s/ or /t/",
        "regex": r"\b(th[a-z]{2,}|[a-z]{2,}th)\b",
        "title_fa": "تلفظ صدای سایشی دندانی /θ/",
        "guidance_fa": "صدای /θ/ در فارسی وجود ندارد و معمولاً به /s/ یا /t/ تبدیل می‌شود. نوک زبان باید دقیقاً بین دندان‌های پیشین بالا و پایین قرار گیرد (مانند think، thought و three).",
    },
    {
        "sound": "Consonant Cluster Epenthesis",
        "regex": r"\b(s[ptkmnclf][a-z]{2,})\b",
        "title_fa": "پرهیز از درج واکه کمکی پیش از خوشه‌های بی‌صدا (Epenthesis)",
        "guidance_fa": "ساختار هجای فارسی اجازه وجود خوشه صامت در آغاز واژه را نمی‌دهد، لذا زبان‌آموزان ناخودآگاه یک کسره /e/ به ابتدای کلماتی مثل sport یا student اضافه می‌کنند. شروع صوت باید مستقیماً با صدای سوت‌مانند /s/ باشد.",
    },
]


@dataclass
class EvaluationIssue:
    id: str
    category: str  # grammar | lexical | cohesion | task | pronunciation
    mistake_tag: str
    snippet: str
    suggestion: str
    explanation_en: str
    explanation_fa: str
    is_style_only: bool = False
    source: str = "layer1-l1-rules"
    part: int | None = None
    task: int | None = None

    def to_ielts_annotation(self) -> dict[str, Any]:
        out: dict[str, Any] = {
            "snippet": self.snippet,
            "category": self.category,
            "suggestion": self.suggestion,
            "explanation_en": self.explanation_en,
            "explanation_fa": self.explanation_fa,
            "source": self.source,
            "is_style_only": self.is_style_only,
        }
        if self.task is not None:
            out["task"] = self.task
        if self.part is not None:
            out["part"] = self.part
        return out

    def to_mentor_error(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "category": self.category,
            "mistake_tag": self.mistake_tag,
            "original_snippet": self.snippet,
            "suggested_fix": self.suggestion,
            "explanation_en": self.explanation_en,
            "explanation_fa": self.explanation_fa,
            "is_style_only": self.is_style_only,
            "is_accepted": False,
            "source": self.source,
        }


@dataclass
class LinguisticFeatures:
    word_count: int = 0
    unique_word_count: int = 0
    sentence_count: int = 0
    paragraph_count: int = 0
    avg_sentence_length: float = 0.0
    sentence_length_std: float = 0.0
    ttr: float = 0.0
    root_ttr: float = 0.0  # Guiraud's R = unique / sqrt(N), length-robust
    awl_words: list[str] = field(default_factory=list)
    awl_ratio: float = 0.0
    vague_ratio: float = 0.0
    cohesive_markers: list[str] = field(default_factory=list)
    discourse_markers: list[str] = field(default_factory=list)
    idioms_used: list[str] = field(default_factory=list)
    hesitation_count: int = 0
    hesitation_ratio: float = 0.0
    subordinate_clauses: int = 0
    relative_clauses: int = 0
    passive_constructions: int = 0
    modal_verbs: int = 0
    conditional_or_inversion: int = 0
    syntactic_variety_score: float = 0.0
    prompt_copy_ratio: float = 0.0
    repetition_ratio: float = 0.0
    connector_stuffing: bool = False
    sentences: list[str] = field(default_factory=list)
    paragraphs: list[str] = field(default_factory=list)
    issues: list[EvaluationIssue] = field(default_factory=list)
    phonology_flags: list[dict[str, Any]] = field(default_factory=list)


def split_sentences(text: str) -> list[str]:
    if not text or not text.strip():
        return []
    raw_parts = re.split(r"(?<=[.!?])\s+|\n+", text.strip())
    return [s.strip() for s in raw_parts if len(s.strip()) >= 3]


def split_paragraphs(text: str) -> list[str]:
    if not text or not text.strip():
        return []
    return [p.strip() for p in re.split(r"\n\s*\n+", text.strip()) if len(p.strip()) >= 8]


def _ngrams(tokens: list[str], n: int) -> set[tuple[str, ...]]:
    if len(tokens) < n:
        return set()
    return {tuple(tokens[i : i + n]) for i in range(len(tokens) - n + 1)}


def _compute_prompt_copy_ratio(response_tokens: list[str], prompt_text: str) -> float:
    if not prompt_text or len(response_tokens) < 8:
        return 0.0
    prompt_tokens = re.findall(r"\b[a-z]+\b", prompt_text.lower())
    if len(prompt_tokens) < 6:
        return 0.0
    resp_4 = _ngrams(response_tokens, 4)
    prompt_4 = _ngrams(prompt_tokens, 4)
    if not resp_4 or not prompt_4:
        return 0.0
    overlap = len(resp_4.intersection(prompt_4))
    return round(overlap / max(1, len(resp_4)), 3)


def _compute_repetition_ratio(tokens: list[str], sentences: list[str]) -> float:
    if len(tokens) < 12:
        return 0.0
    # 3-gram repetition ratio
    trigrams = [tuple(tokens[i : i + 3]) for i in range(len(tokens) - 2)]
    unique_trigrams = len(set(trigrams))
    trigram_dup = 1.0 - (unique_trigrams / max(1, len(trigrams)))

    # Duplicate normalized sentences
    norm_sents = [re.sub(r"[^a-z0-9]+", " ", s.lower()).strip() for s in sentences]
    sent_dup = 0.0
    if len(norm_sents) >= 2:
        sent_dup = 1.0 - (len(set(norm_sents)) / len(norm_sents))

    return round(max(trigram_dup, sent_dup), 3)


def extract_linguistic_features(
    text: str,
    mode: str = "writing",
    prompt_text: str = "",
    task: int | None = None,
    part: int | None = None,
) -> LinguisticFeatures:
    """Extract objective Layer 1 linguistic, syntactic, L1-transfer, and anti-gaming features."""
    clean = (text or "").strip()
    if not clean:
        return LinguisticFeatures()

    lower = clean.lower()
    tokens = re.findall(r"\b[a-z']+\b", lower)
    alpha_tokens = [t.strip("'") for t in tokens if t.strip("'").isalpha()]
    word_count = len(re.findall(r"\b[\w'-]+\b", clean))
    unique_words = set(alpha_tokens)
    unique_count = len(unique_words)

    sentences = split_sentences(clean)
    paragraphs = split_paragraphs(clean)
    sentence_count = max(1, len(sentences))
    paragraph_count = max(1, len(paragraphs))

    sent_lengths = [len(re.findall(r"\b[\w'-]+\b", s)) for s in sentences] or [word_count]
    avg_len = sum(sent_lengths) / max(1, len(sent_lengths))
    variance = sum((l - avg_len) ** 2 for l in sent_lengths) / max(1, len(sent_lengths))
    len_std = math.sqrt(variance)

    ttr = unique_count / max(1, len(alpha_tokens))
    root_ttr = unique_count / math.sqrt(max(1, len(alpha_tokens)))

    awl_words = sorted(unique_words.intersection(ACADEMIC_WORD_LIST))
    awl_ratio = len(awl_words) / max(1, unique_count)
    vague_hits = sum(1 for t in alpha_tokens if t in VAGUE_INFORMAL_WORDS)
    vague_ratio = vague_hits / max(1, len(alpha_tokens))

    cohesive_markers = [
        m for m in COHESIVE_CONNECTORS if re.search(rf"\b{re.escape(m)}\b", lower)
    ]
    discourse_markers = [
        m for m in SPOKEN_DISCOURSE_MARKERS if re.search(rf"\b{re.escape(m)}\b", lower)
    ]
    idioms_used = [
        c for c in SPOKEN_IDIOMATIC_COLLOCATIONS if c in lower
    ]

    hesitation_count = sum(
        len(re.findall(rf"\b{re.escape(m)}\b", lower)) for m in HESITATION_MARKERS
    )
    hesitation_ratio = hesitation_count / max(1, word_count)

    # Syntactic sophistication markers
    subordinators = [
        "although", "even though", "whereas", "while", "unless", "provided that",
        "despite", "in spite of", "because", "since", "so that", "in order that",
    ]
    subordinate_clauses = sum(
        len(re.findall(rf"\b{re.escape(s)}\b", lower)) for s in subordinators
    )
    relative_clauses = len(re.findall(r"\b(?:which|whose|whereby|whom|in which|for which)\b", lower))
    passive_constructions = len(
        re.findall(r"\b(?:is|are|was|were|been|being)\s+[a-z]{3,}(?:ed|en|wn|ht|lt)\b", lower)
    )
    modal_verbs = len(re.findall(r"\b(?:might|could|would|should|must|may|ought to)\b", lower))
    conditional_or_inversion = len(
        re.findall(
            r"\b(?:if\s+[^.!?]{3,60}\b(?:would|could|might)\b|not\s+only\b|rarely\s+(?:do|does|did|have|has)|seldom\s+(?:do|does|did|have|has)|it\s+is\s+[^.!?]{2,30}\s+that)\b",
            lower,
        )
    )

    variety_types = sum(
        1
        for count in (
            subordinate_clauses,
            relative_clauses,
            passive_constructions,
            modal_verbs,
            conditional_or_inversion,
        )
        if count > 0
    )
    # 0..1 normalized syntactic sophistication score
    syntactic_variety_score = round(
        min(
            1.0,
            (variety_types * 0.14)
            + min(0.30, (subordinate_clauses + relative_clauses + conditional_or_inversion) / max(6.0, sentence_count * 1.5)),
        ),
        3,
    )

    # Anti-gaming signals
    prompt_copy_ratio = _compute_prompt_copy_ratio(alpha_tokens, prompt_text)
    repetition_ratio = _compute_repetition_ratio(alpha_tokens, sentences)
    total_connector_hits = sum(
        len(re.findall(rf"\b{re.escape(m)}\b", lower)) for m in COHESIVE_CONNECTORS
    )
    connector_stuffing = (
        word_count >= 25
        and (total_connector_hits / max(1, sentence_count) > 1.4 or (total_connector_hits / max(1, word_count)) > 0.12)
        and root_ttr < 5.5
    )

    # Layer 1 Persian-L1 & Grammar rules
    issues: list[EvaluationIssue] = []
    for rule in PERSIAN_L1_AND_GRAMMAR_RULES:
        if mode not in rule["modes"]:
            continue
        match = re.search(rule["pattern"], clean, re.IGNORECASE)
        if match:
            issues.append(
                EvaluationIssue(
                    id=rule["id"],
                    category=rule["category"],
                    mistake_tag=rule["mistake_tag"],
                    snippet=match.group(0),
                    suggestion=rule["suggestion"],
                    explanation_en=rule["explanation_en"],
                    explanation_fa=rule["explanation_fa"],
                    is_style_only=bool(rule.get("is_style_only", False)),
                    source="layer1-l1-rules",
                    task=task,
                    part=part,
                )
            )

    # Persian Phonological Interference flags (for speaking)
    phonology_flags: list[dict[str, Any]] = []
    if mode == "speaking":
        for pat in PERSIAN_PHONOLOGICAL_PATTERNS:
            matches = re.findall(pat["regex"], lower)
            hits = sorted(set(matches))[:3]
            if hits:
                phonology_flags.append(
                    {
                        "sound": pat["sound"],
                        "title_fa": pat["title_fa"],
                        "guidance_fa": pat["guidance_fa"],
                        "sample_words": hits,
                    }
                )

    return LinguisticFeatures(
        word_count=word_count,
        unique_word_count=unique_count,
        sentence_count=sentence_count,
        paragraph_count=paragraph_count,
        avg_sentence_length=round(avg_len, 2),
        sentence_length_std=round(len_std, 2),
        ttr=round(ttr, 3),
        root_ttr=round(root_ttr, 2),
        awl_words=awl_words,
        awl_ratio=round(awl_ratio, 3),
        vague_ratio=round(vague_ratio, 3),
        cohesive_markers=cohesive_markers,
        discourse_markers=discourse_markers,
        idioms_used=idioms_used,
        hesitation_count=hesitation_count,
        hesitation_ratio=round(hesitation_ratio, 3),
        subordinate_clauses=subordinate_clauses,
        relative_clauses=relative_clauses,
        passive_constructions=passive_constructions,
        modal_verbs=modal_verbs,
        conditional_or_inversion=conditional_or_inversion,
        syntactic_variety_score=syntactic_variety_score,
        prompt_copy_ratio=prompt_copy_ratio,
        repetition_ratio=repetition_ratio,
        connector_stuffing=connector_stuffing,
        sentences=sentences,
        paragraphs=paragraphs,
        issues=issues,
        phonology_flags=phonology_flags,
    )
