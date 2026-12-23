import { buildAdventureStory, NodeDraft, EndingDraft } from "../builder";
import type { AdventureStory } from "../../reading-adventure-types";

// ============================================================================
// STORY 5 (C2 - Adult Mastery): Project Boreas: Sub-Zero Stratospheric Extraction (عملیات نجات فضاپیمای سرگردان در استراتوسفر)
// Genre: Thriller & Rescue (هیجان و نجات‌بخشی)
// CEFR: C2 (High-altitude aerospace terminology, high-stakes medical deduction, cleft sentences, literary inversion)
// Characters: Pararescue Commander Nathan Mercer, Aeromedical Director Dr. Elena Rostova
// ============================================================================

const nodes: NodeDraft[] = [
  // STEP 1: Root
  {
    stepNumber: 1,
    pathCode: "root",
    passageEn:
      "Thirty-two thousand meters above the desolate pack-ice of the Svalbard archipelago, where the curvature of the Earth glowed in luminous sapphire beneath a black void studded with cold stars, catastrophic failure struck the suborbital craft *Icarus IX*. Piloted by veteran astronaut Dr. Marcus Thorne and carrying two civilian astrobiologists, Dr. Sarah Lin and Dr. Erik Dahl, the experimental scramjet suffered an uncontained turbine blade disintegration at Mach 4.2. With both primary thrusters severed and the reaction control system bleeding hydrazine, the vessel entered an uncontrollable flat spin, descending at one hundred and eighty meters per second toward the freezing polar vortex. Scrambled from Tromsø Air Station aboard the supersonic suborbital rescue shuttle *Valkyrie*, Pararescue Commander Nathan Mercer and Aeromedical Director Dr. Elena Rostova established visual contact. Through the shattered cockpit canopy of *Icarus IX*, Thorne’s telemetry broadcast critical hypobaric hypoxia, with cockpit oxygen levels plunging below eight percent.",
    keywords: [
      { word: "hypobaric", meaningFa: "کم‌فشار، مربوط به فشار بسیار پایین جو در ارتفاعات", phonetic: "/ˌhaɪpəʊˈbærɪk/" },
      { word: "hypoxia", meaningFa: "هیپوکسی، کمبود اکسیژن در بافت‌های بدن و مغز", phonetic: "/haɪˈpɒksiə/" },
      { word: "disintegration", meaningFa: "تلاشی، از هم پاشیدن ناگهانی و خرد شدن فیزیکی قطعات", phonetic: "/dɪsˌɪntɪˈɡreɪʃn/" },
      { word: "canopy", meaningFa: "شیشه کابین خلبان، کانوپی شفاف جنگنده یا فضاپیما", phonetic: "/ˈkænəpi/" },
    ],
    question: {
      promptEn: "What dual catastrophic emergencies crippled the suborbital craft *Icarus IX*?",
      promptFa: "چه دو بحران سهمگینی فضاپیمای ایکاروس ۹ را بر فراز قطب در آستانه نابودی قرار داد؟",
      options: [
        "Uncontained turbine disintegration at Mach 4.2 leading to a flat spin and hypobaric hypoxia",
        "A lightning strike that disabled the primary navigation computers",
        "A frozen fuel line that caused premature engine shutdown on runway rollout",
      ],
      correctIndex: 0,
      hintSnippet: "the experimental scramjet suffered an uncontained turbine blade disintegration at Mach 4.2. With both primary thrusters severed and the reaction control system bleeding hydrazine, the vessel entered an uncontrollable flat spin, descending at one hundred and eighty meters per second toward the freezing polar vortex. Scrambled from Tromsø Air Station aboard the supersonic suborbital rescue shuttle *Valkyrie*, Pararescue Commander Nathan Mercer and Aeromedical Director Dr. Elena Rostova established visual contact. Through the shattered cockpit canopy of *Icarus IX*, Thorne’s telemetry broadcast critical hypobaric hypoxia, with cockpit oxygen levels plunging below eight percent",
      clueFa: "متلاشی شدن پره‌های توربین در سرعت ۴.۲ ماخ باعث چرخش مارپیچی سقوط آزاد و افت اکسیژن کابین به زیر ۸ درصد شده بود!",
    },
    choiceA: {
      labelEn: "Execute a supersonic matched-velocity dive to deploy *Valkyrie's* carbon-composite magnetic docking harpoons!",
      labelFa: "با شیرجه مافوق‌صوت سرعت فضاپیما را هماهنگ کن و چنگک‌های مغناطیسی کربنی را شلیک کن!",
      descriptionFa: "مهار فیزیکی فضاپیمای چرخان در هوا قبل از رسیدن به ارتفاع متراکم و انفجار بدنه.",
    },
    choiceB: {
      labelEn: "Perform a high-altitude HALO space-dive onto the crippled hull to manually seal the cockpit life-support valve!",
      labelFa: "با لباس فضایی سقوط آزاد مستقیماً روی بدنه ایکاروس فرود بیا تا دریچه اکسیژن را دستی ببندی!",
      descriptionFa: "اقدامی بی‌نهایت جسورانه و تک‌نفره برای نجات سرنشینان در حال خفگی در ارتفاع ۳۲ کیلومتری.",
    },
  },

  // STEP 2 (A & B)
  {
    stepNumber: 2,
    pathCode: "A",
    passageEn:
      "Elena synchronized the shuttle's fly-by-wire computers to match the sickening 36-RPM flat spin of the tumbling craft. Diving through supersonic turbulence, Nathan fired four pneumatic harpoons tipped with rare-earth neodymium electromagnets. The titanium tethers struck the structural titanium wing spars of *Icarus IX* with a jarring metallic resonance. As the winches engaged, the dynamic strain gauges screamed near their failure thresholds, but the violent rotation was arrested. An emergency oxygen supply came online for all three occupants. However, the friction generated by aerodynamic deceleration ignited a cryogenic hydrazine fuel leak along the damaged port nacelle, threatening an imminent fuel-air detonation.",
    keywords: [
      { word: "arrested", meaningFa: "متوقف شد، مهار گردید و از حرکت بازایستاد", phonetic: "/əˈrestɪd/" },
      { word: "spars", meaningFa: "تیرک‌های اصلی و اسکلت نگهدارنده بال هواپیما", phonetic: "/spɑːz/" },
      { word: "pneumatic", meaningFa: "پنوماتیک، بادی و فعال‌شونده با هوای فشرده", phonetic: "/njuːˈmætɪk/" },
      { word: "nacelle", meaningFa: "محفظه موتور در زیر یا روی بال هواپیما و فضاپیما", phonetic: "/nəˈsel/" },
    ],
    question: {
      promptEn: "What immediate danger threatened the crippled craft right after the magnetic harpoons arrested its spin?",
      promptFa: "درست بعد از متوقف شدن چرخش فضاپیما، چه خطر مرگباری جان سرنشینان را تهدید کرد؟",
      options: [
        "Friction ignited a cryogenic hydrazine fuel leak along the port engine nacelle",
        "The magnetic cables snapped due to sub-zero brittleness",
        "The pilots lost consciousness due to excessive positive G-forces",
      ],
      correctIndex: 0,
      hintSnippet: "friction generated by aerodynamic deceleration ignited a cryogenic hydrazine fuel leak along the damaged port nacelle, threatening an imminent fuel-air detonation",
      clueFa: "اصطکاک ترمودینامیکی باعث آتش گرفتن نشت سوخت هیدرازین در موتور چپ شد و خطر انفجار حتمی پدید آمد!",
    },
    choiceA: {
      labelEn: "Discharge *Valkyrie's* liquid nitrogen cryogenic suppression cannon to extinguish the hydrazine flame!",
      labelFa: "توپ آتش‌نشانی نیتروژن مایع فوق‌سرد را به سوی شعله‌های هیدرازین شلیک کن!",
      descriptionFa: "خاموش کردن فوری آتش در دمای منفی ۱۹۶ درجه قبل از سرایت به مخزن اصلی.",
    },
    choiceB: {
      labelEn: "Sever the burning port wing nacelle using a precision micro-explosive shaped cutting charge!",
      labelFa: "موتور شعله‌ور چپ را با خرج انفجاری لیزری باریک از بال جدا و در آسمان رها کن!",
      descriptionFa: "قطع عضو مکانیکی هواپیما برای نجات کل کابین و سرنشینان از انفجار مهیب.",
    },
  },
  {
    stepNumber: 2,
    pathCode: "B",
    passageEn:
      "Nathan plummeted from the cargo ramp of *Valkyrie* into the rarefied stratospheric slipstream at minus fifty-eight degrees Celsius. Clad in a pressurized carbon-nanotube atmospheric diving exoskeleton, he utilized miniaturized cold-gas thrusters mounted on his wrists to steer through the roaring vortex. Landing with pinpoint precision upon the fuselage of *Icarus IX*, Nathan clamped his magnetic boots onto the skin of the craft. Elena brought the spin under control from the shuttle. Through the frosted polycarbonate canopy, he observed Thorne collapsed over the yoke; connecting an umbilical oxygen feed directly into the emergency hull port, Nathan restored pressurized life-support with twelve seconds to spare before irreversible brain death.",
    keywords: [
      { word: "slipstream", meaningFa: "بادزن، جریان هوای پرفشار و پرسرعت پشت جسم متحرک در فضا", phonetic: "/ˈslɪpstriːm/" },
      { word: "exoskeleton", meaningFa: "اسکلت بیرونی تقویتی با موتورهای کمکی برای انسان", phonetic: "/ˈeksəʊskelɪtn/" },
      { word: "umbilical", meaningFa: "کابل و شیلنگ رابط حیاتی (اکسیژن، برق و سوخت)", phonetic: "/ʌmˈbɪlɪkl/" },
      { word: "fuselage", meaningFa: "بدنه اصلی هواپیما یا فضاپیما", phonetic: "/ˈfjuːzəlɑːʒ/" },
    ],
    question: {
      promptEn: "How did Nathan prevent irreversible hypoxia for the unconscious pilot Thorne?",
      promptFa: "نیتن چطور مانع از مرگ مغزی ناشی از کمبود اکسیژن برای خلبان بیهوش شد؟",
      options: [
        "He connected an umbilical oxygen feed directly into the emergency hull port with twelve seconds to spare",
        "He broke the canopy with an emergency titanium axe",
        "He manually steered the craft down to sea level within thirty seconds",
      ],
      correctIndex: 0,
      hintSnippet: "connecting an umbilical oxygen feed directly into the emergency hull port, Nathan restored pressurized life-support with twelve seconds to spare",
      clueFa: "با اتصال شیلنگ اکسیژن رابط به پورت اضطراری بدنه، ظرف ۱۲ ثانیه مانع از مرگ مغزی خلبان شد!",
    },
    choiceA: {
      labelEn: "Rig a manual carbon tow-bridle to guide the gliding craft into a high-altitude aerodynamic draft behind *Valkyrie*!",
      labelFa: "مهار کابلی دستی ببند تا گلایدر آسیب‌دیده در تونل باد پشت شاتل امداد قرار گیرد!",
      descriptionFa: "پرواز امن در سایه آیرودینامیک شاتل برای کاستن از فشار باد روی بال‌های خسته.",
    },
    choiceB: {
      labelEn: "Deploy *Icarus IX's* auxiliary supersonic drag chute to bleed airspeed for a water ditching coordinate!",
      labelFa: "چتر ترمز صوتی کمکی را باز کن تا سرعت کم شود و برای فرود روی آب‌های یخ‌زده آماده شوید!",
      descriptionFa: "کاستن از سرعت سرسام‌آور برای فرود مدیریت‌شده در نزدیکی ناو هواپیمابر نجات.",
    },
  },

  // STEP 3 (AA, AB, BA, BB)
  {
    stepNumber: 3,
    pathCode: "AA",
    passageEn:
      "The cryogenic nitrogen barrage smothered the hydrazine fire in three milliseconds, enshrouding the engine nacelle in a plume of white frost. With the thermal threat neutralized, Elena reeled the tethered craft to within ten meters of *Valkyrie’s* dorsal docking cradle. Inside *Icarus IX*, Thorne regained consciousness, his trembling hands grasping the secondary flight controls. 'Valkyrie, my flight surfaces are seized,' Thorne croaked over the intercom, 'we are descending into the cloud deck over the Barents Sea at Mach 1.6!'",
    keywords: [
      { word: "smothered", meaningFa: "فرونشاند، خفه کرد (شعله‌های آتش)", phonetic: "/ˈsmʌðəd/" },
      { word: "dorsal", meaningFa: "پشتی، واقع بر روی قسمت پشت یا فوقانی بدنه", phonetic: "/ˈdɔːsl/" },
      { word: "intercom", meaningFa: "ارتباط رادیویی داخلی میان دو پرنده", phonetic: "/ˈɪntəkɒm/" },
      { word: "plume", meaningFa: "توده دود یا بخار قارچی‌شکل متصاعدشده در هوا", phonetic: "/pluːm/" },
    ],
    question: {
      promptEn: "What new crisis did pilot Thorne report after regaining consciousness?",
      promptFa: "خلبان تورن پس از به هوش آمدن چه بحران تازه‌ای را گزارش داد؟",
      options: [
        "His flight control surfaces were seized while descending at Mach 1.6 toward the Barents Sea",
        "The ejection seats had accidentally armed themselves",
        "The main landing gear had jammed inside the wheel wells",
      ],
      correctIndex: 0,
      hintSnippet: "my flight surfaces are seized,' Thorne croaked over the intercom, 'we are descending into the cloud deck over the Barents Sea at Mach 1.6",
      clueFa: "گزارش داد که سطوح هدایت پرواز قفل شده و با سرعت ۱.۶ ماخ به سوی دریای بارنتز در حال سقوطند!",
    },
    choiceA: {
      labelEn: "Engage *Valkyrie's* dorsal magnetic clamp to lock both fuselages together as a composite biplane glider!",
      labelFa: "قفل مغناطیسی پشت شاتل را فعال کن تا دو بدنه مثل یک گلایدر مرکب دوباله به هم چفت شوند!",
      descriptionFa: "هدایت مستقیم هر دو هواپیما با سیستم پرواز شاتل برای فرود مشترک بدون ریسک سقوط.",
    },
    choiceB: {
      labelEn: "Transmit an electromagnetic pulse override to force-reboot *Icarus IX's* hydraulic actuators!",
      labelFa: "یک پالس مغناطیسی کنترلی بفرست تا جک‌های هیدرولیک سطوح پرواز ری‌استارت شوند!",
      descriptionFa: "بازگرداندن کنترل سکان‌ها به دست خلبان با بازنشانی دیجیتال سیستم‌ها.",
    },
  },
  {
    stepNumber: 3,
    pathCode: "AB",
    passageEn:
      "The shaped cutting charge detonated with surgical precision, shearing the burning port nacelle cleanly into the polar abyss where it plunged harmlessly into pack ice thirty kilometers below. Free of the asymmetric drag and fire, *Icarus IX* leveled out into a stable hypersonic glide. Elena monitored the cabin telemetry; while Thorne was reviving, civilian astrobiologist Dr. Sarah Lin was suffering from acute tension pneumothorax due to the sudden decompression.",
    keywords: [
      { word: "shearing", meaningFa: "بریدن با نیروی برشی، قطع تمیز فلز در کسری از ثانیه", phonetic: "/ˈʃɪərɪŋ/" },
      { word: "pneumothorax", meaningFa: "پنوموتوراکس (تجمع هوا در حفره قفسه سینه و فشار روی ریه)", phonetic: "/ˌnjuːməʊˈθɔːræks/" },
      { word: "decompression", meaningFa: "کاهش ناگهانی فشار هوای کابین", phonetic: "/ˌdiːkəmˈpreʃn/" },
      { word: "asymmetric", meaningFa: "نامتقارن، نامتوازن در دو سوی بال", phonetic: "/ˌeɪsɪˈmetrɪk/" },
    ],
    question: {
      promptEn: "What life-threatening medical emergency afflicted passenger Dr. Sarah Lin?",
      promptFa: "چه اورژانس پزشکی حادی جان دکتر سارا لین را به خطر انداخته بود؟",
      options: [
        "Acute tension pneumothorax resulting from sudden decompression",
        "Severe chemical burns from hydrazine fumes",
        "Hypothermic cardiac arrest caused by sub-zero wind",
      ],
      correctIndex: 0,
      hintSnippet: "civilian astrobiologist Dr. Sarah Lin was suffering from acute tension pneumothorax due to the sudden decompression",
      clueFa: "به دلیل افت ناگهانی فشار هوا دچار پنوموتوراکس حاد ریوی (تجمع هوا در قفسه سینه) شده بود!",
    },
    choiceA: {
      labelEn: "Perform a pressurized robotic needle thoracostomy using *Valkyrie's* remote surgical arm!",
      labelFa: "با بازوی جراحی رباتیک شاتل از راه دور سوزن تخلیه فشار ریه را وارد قفسه سینه کن!",
      descriptionFa: "تخلیه فوری هوای اضافی ریه در حین پرواز مافوق‌صوت برای نجات جان بیمار.",
    },
    choiceB: {
      labelEn: "Order an immediate emergency dive to ten thousand feet to equalize ambient barometric pressure!",
      labelFa: "شیرجه سریع به ارتفاع ۱۰ هزار پایی برای یکسان‌سازی فشار جوی و تنفس راحت‌تر!",
      descriptionFa: "کاستن از ارتفاع برای رساندن بیمار به هوای غلیظ‌تر و احیای طبیعی ریه‌ها.",
    },
  },
  {
    stepNumber: 3,
    pathCode: "BA",
    passageEn:
      "Secured to the fuselage by his magnetic harness, Nathan completed rigging the carbon tow-bridle. *Valkyrie* slipped directly ahead of *Icarus IX*, its aerodynamic wake shielding the fragile damaged craft from violent atmospheric buffeting. Behind the supersonic wave-rider, the two vessels moved in majestic tandem at Mach 2.5 through the glowing green ribbons of the aurora borealis. Inside the cockpit, Thorne signaled through the canopy: both scientists were stable, and the landing coordinates in northern Norway were programmed.",
    keywords: [
      { word: "buffeting", meaningFa: "تکان‌های شدید آیرودینامیکی ناشی از برخورد تندبادها", phonetic: "/ˈbʌfɪtɪŋ/" },
      { word: "tandem", meaningFa: "پشت‌سرهم، در یک راستا و هماهنگ به صورت زنجیره‌ای", phonetic: "/ˈtændəm/" },
      { word: "harness", meaningFa: "مهار ایمنی، کمربند مجهز نگه‌دارنده کوهنوردی و فضانوردی", phonetic: "/ˈhɑːnɪs/" },
      { word: "aurora", meaningFa: "شفق قطبی با رقص نورهای سبز در آسمان شب", phonetic: "/ɔːˈrɔːrə/" },
    ],
    question: {
      promptEn: "How did *Valkyrie* shield the damaged craft from violent atmospheric buffeting?",
      promptFa: "شاتل والکری چگونه هواپیمای آسیب‌دیده را از تکان‌های شدید در امان نگه داشت؟",
      options: [
        "It flew directly ahead so its aerodynamic wake shielded the fragile craft",
        "It sprayed a polymer foam over the nose cone to absorb shockwaves",
        "It fired counter-thrusters that cancelled all wind turbulence",
      ],
      correctIndex: 0,
      hintSnippet: "Valkyrie* slipped directly ahead of *Icarus IX*, its aerodynamic wake shielding the fragile damaged craft from violent atmospheric buffeting",
      clueFa: "درست جلوی آن پرواز کرد تا چتر آیرودینامیکی‌اش مانع از برخورد بادهای خشن به بدنه آسیب‌دیده شود!",
    },
    choiceA: {
      labelEn: "Guide the tandem formation to a flawless synchronized landing at Evenes Airfield!",
      labelFa: "هر دو پرنده را با هماهنگی میلی‌متری برای فرود روی باند فرودگاه اِوِنس نروژ هدایت کن!",
      descriptionFa: "نشاندن شاهکار نجات مافوق‌صوت در تاریخ هوانوردی روی باند بتنی.",
    },
    choiceB: {
      labelEn: "Transfer the injured crew across the pressurized transit sleeve before the final descent!",
      labelFa: "سرنشینان مجروح را از لوله رابط تحت فشار به داخل کابین پزشکی والکری منتقل کن!",
      descriptionFa: "انتقال امن بیماران به بیمارستان پرنده قبل از ورود به لایه‌های پرفشار پایین.",
    },
  },
  {
    stepNumber: 3,
    pathCode: "BB",
    passageEn:
      "The auxiliary supersonic drag chute deployed with a sharp sonic crack. The massive Kevlar parachute blossomed into the upper stratosphere, decelerating *Icarus IX* from Mach 3.0 to subsonic glide speeds within forty-five seconds. Nathan held tight to the handrails as the G-forces pressed him flat against the titanium hull. Below, the dark waters of the Arctic Ocean opened between ice floes, where the guided missile frigate *HNoMS Otto Sverdrup* was steaming at full flank speed, its searchlights slicing the polar dusk.",
    keywords: [
      { word: "decelerating", meaningFa: "کاستن از سرعت، شتاب منفی دادن به پرنده", phonetic: "/diːˈseləreɪtɪŋ/" },
      { word: "flank", meaningFa: "حداکثر توان موتورهای یک ناو جنگی برای حرکت سریع", phonetic: "/flæŋk/" },
      { word: "floes", meaningFa: "تخه‌تخه‌های یخ شناور در اقیانوس قطبی", phonetic: "/fləʊz/" },
      { word: "frigate", meaningFa: "ناوچه موشک‌انداز اسکورت دریایی", phonetic: "/ˈfrɪɡət/" },
    ],
    question: {
      promptEn: "What naval vessel was steaming at full flank speed to assist the descending craft?",
      promptFa: "کدام شناور جنگی با حداکثر سرعت برای امدادرسانی به سوی محل فرود می‌شتافت؟",
      options: [
        "The guided missile frigate HNoMS Otto Sverdrup",
        "A nuclear icebreaker from Murmansk",
        "A commercial fishing trawler caught in the storm",
      ],
      correctIndex: 0,
      hintSnippet: "where the guided missile frigate *HNoMS Otto Sverdrup* was steaming at full flank speed",
      clueFa: "ناوچه موشک‌انداز نروژی اتو اسوردروپ با نورافکن‌هایش در میان یخ‌ها به پیش می‌آمد!",
    },
    choiceA: {
      labelEn: "Execute an emergency water ditching adjacent to the frigate's searchlight corridor!",
      labelFa: "فرود اضطراری روی آب را درست در امتداد باریکه نورافکن ناو جنگی انجام بده!",
      descriptionFa: "نجات فوری سرنشینان توسط قایق‌های تندرو و جرثقیل ناو در کمتر از سه دقیقه.",
    },
    choiceB: {
      labelEn: "Guide the parachute onto a broad multi-year ice floe to maintain dry thermal isolation!",
      labelFa: "چتر را به سوی یک تخته‌یخ ضخیم چندساله هدایت کن تا سرنشینان در آب نیفتند و خشک بمانند!",
      descriptionFa: "فرود روی یخ خشک برای پیشگیری قطعی از سرمازدگی کشنده آب‌های قطبی.",
    },
  },

  // STEP 4 (AAA, AAB, ABA, ABB, BAA, BAB, BBA, BBB)
  {
    stepNumber: 4,
    pathCode: "AAA",
    passageEn:
      "The dorsal magnetic clamps locked with a triumphant hydraulic thud. Merged into a unified composite delta glider, *Valkyrie* and *Icarus IX* became one. Elena assumed full computerized control through the rescue shuttle's flight surfaces, navigating through the turbulent tropospheric jet stream. Below them, the snow-covered fjords of Troms county sparkled beneath the polar twilight as the runway approach lights illuminated the gloom.",
    keywords: [
      { word: "composite", meaningFa: "مرکب، تشکیل‌شده از پیوند دو سازه به یک سازه واحد", phonetic: "/ˈkɒmpəzɪt/" },
      { word: "fjords", meaningFa: "آبدره‌ها، خلیج‌های باریک و عمیق صخره‌ای در سواحل نروژ", phonetic: "/fjɔːdz/" },
      { word: "tropospheric", meaningFa: "تروپوسفری، مربوط به پایین‌ترین لایه جو که ابر و باد در آن است", phonetic: "/ˌtrɒpəˈsfɪərɪk/" },
      { word: "clamps", meaningFa: "گیره‌ها" },
    ],
    question: {
      promptEn: "How did the combined aircraft handle flight control after the dorsal clamps locked?",
      promptFa: "پس از قفل شدن بست‌های پشتی، هدایت پرواز دو هواپیمای متصل چگونه انجام شد؟",
      options: [
        "Elena assumed full computerized control through the rescue shuttle's flight surfaces as a unified glider",
        "Both pilots wrestled with manual cables simultaneously",
        "The engines shut down completely to rely solely on parachutes",
      ],
      correctIndex: 0,
      hintSnippet: "Elena assumed full computerized control through the rescue shuttle's flight surfaces, navigating through the turbulent tropospheric jet stream",
      clueFa: "النا کنترل کامل رایانه‌ای هر دو سطح آیرودینامیکی را به عنوان یک گلایدر واحد به دست گرفت!",
    },
    choiceA: {
      labelEn: "Touch down in a flawless tandem landing on the heated military tarmac at Tromsø!",
      labelFa: "فرود هماهنگ و بی‌نقص دو فضاپیما را روی باند مجهز و گرم پایگاه ترومسو به سرانجام رسان!",
      descriptionFa: "شاهکار خلبانی که در تاریخ هوانوردی نظامی جهان ثبت خواهد شد.",
    },
    choiceB: {
      labelEn: "Deploy emergency arresting cables on the runway threshold for immediate deceleration!",
      labelFa: "کابل‌های گیرانداز باند فرودگاه را درگیر کن تا سرعت سنگین دو هواپیما آنی مهار شود!",
      descriptionFa: "تضمین توقف امن بدون کمترین خطر خروج از انتهای باند پوشیده از برف.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "AAB",
    passageEn:
      "The electromagnetic reboot was a resounding success. Pulsed currents reset the hardened actuator circuits, restoring hydraulic pressure to *Icarus IX's* elevons. Thorne tested the stick; the controls responded instantly with crisp, tactile feedback. Flying in formation after the tethers were released, both supersonic aircraft descended through the fjord mist toward the waiting emergency services.",
    keywords: [
      { word: "elevons", meaningFa: "الوان‌ها (شهپر-بالابرهای ترکیبی در هواپیماهای بال‌مثلثی)", phonetic: "/ˈelɪvɒnz/" },
      { word: "tactile", meaningFa: "لمسی، حسی که از طریق بازخورد لمس دست منتقل می‌شود", phonetic: "/ˈtæktaɪl/" },
      { word: "actuator", meaningFa: "محرک مکانیکی، جک هیدرولیکی یا برقی حرکت‌دهنده بال", phonetic: "/ˈæktʃueɪtə(r)/" },
      { word: "formation", meaningFa: "آرایش پروازی منظم دو یا چند فروند پرنده", phonetic: "/fɔːˈmeɪʃn/" },
    ],
    question: {
      promptEn: "What was the result of the electromagnetic pulse reboot on *Icarus IX*?",
      promptFa: "نتیجه ارسال پالس ری‌استارت الکترومغناطیسی بر ایکاروس ۹ چه بود؟",
      options: [
        "It restored hydraulic pressure to the elevons, returning crisp control to Thorne",
        "It fried the remaining battery banks, causing total darkness",
        "It ejected the flight recorder into the sea",
      ],
      correctIndex: 0,
      hintSnippet: "restoring hydraulic pressure to *Icarus IX's* elevons. Thorne tested the stick; the controls responded instantly with crisp, tactile feedback",
      clueFa: "فشار هیدرولیک بالابرها بازگشت و سکان‌ها با فرمانی دقیق و چابک به دست خلبان پاسخ دادند!",
    },
    choiceA: {
      labelEn: "Escort Thorne in side-by-side military formation down the landing glide slope!",
      labelFa: "تورن را بال‌به‌بال در آرایش نظامی تا لمس چرخ‌ها روی باند اسکورت کن!",
      descriptionFa: "پرواز شکوهمند دو بالگرد نجات در کنار هم تا لحظه ایمنی مطلق.",
    },
    choiceB: {
      labelEn: "Alert the trauma surgical bay at the regional hospital to prepare for intake!",
      labelFa: "به بخش اورژانس و تروما بیمارستان اعلام آماده‌باش صددرصد برای پذیرش مصدومان بده!",
      descriptionFa: "آمادگی کامل تیم جراحی برای درمان فوری کوچک‌ترین آسیب‌های بدنی سرنشینان.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "ABA",
    passageEn:
      "Elena manipulated the precision surgical haptic interface aboard *Valkyrie*. Guided by real-time ultrasound imaging, the robotic needle punctured the second intercostal space of Dr. Lin’s chest wall with millimeter accuracy. Trapped air hissed out through the one-way flutter valve, instantly decompressing the pleural cavity. Dr. Lin took a deep, audible gasp of life-giving oxygen, her vital signs surging back to safety.",
    keywords: [
      { word: "haptic", meaningFa: "هاپتیک، بازخورد لمسی پیشرفته در جراحی رباتیک از راه دور", phonetic: "/ˈhæptɪk/" },
      { word: "pleural", meaningFa: "جنب، مربوط به پرده دو لایه پوشاننده ریه در قفسه سینه", phonetic: "/ˈplʊərəl/" },
      { word: "intercostal", meaningFa: "بین‌دنده‌ای، فضای میان دو دنده در قفسه سینه", phonetic: "/ˌɪntəˈkɒstl/" },
      { word: "ultrasound", meaningFa: "سونوگرافی و امواج فراصوت تصویربرداری پزشکی", phonetic: "/ˈʌltrəsaʊnd/" },
    ],
    question: {
      promptEn: "How did Elena successfully relieve the life-threatening chest pressure of Dr. Lin?",
      promptFa: "النا چگونه فشار مرگبار قفسه سینه دکتر لین را با موفقیت تخلیه کرد؟",
      options: [
        "Guided by ultrasound, the robotic needle decompressed the pleural cavity with millimeter accuracy",
        "She administered high doses of epinephrine intravenously",
        "She performed manual chest compressions while wearing an EVA glove",
      ],
      correctIndex: 0,
      hintSnippet: "Guided by real-time ultrasound imaging, the robotic needle punctured the second intercostal space of Dr. Lin’s chest wall with millimeter accuracy. Trapped air hissed out through the one-way flutter valve, instantly decompressing the pleural cavity",
      clueFa: "با هدایت سونوگرافی، سوزن رباتیک پرده ریه را با دقت میلی‌متری سوراخ کرد و هوای فشرده تخلیه شد!",
    },
    choiceA: {
      labelEn: "Monitor Lin’s stabilizing vitals while initiating rapid atmospheric descent into Tromsø!",
      labelFa: "علائم حیاتی باثبات دکتر لین را پایش کن و فرود سریع به پایگاه ترومسو را کلید بزن!",
      descriptionFa: "رساندن سریع بیمار به بیمارستان تخصصی پس از جراحی موفق در آسمان.",
    },
    choiceB: {
      labelEn: "Transmit the surgical telemetry to international aerospace medicine journals!",
      labelFa: "داده‌های این جراحی رباتیک فراصوت در آسمان را برای مجلات علمی هوافضا بفرست!",
      descriptionFa: "ثبت اولین جراحی نجات مافوق‌صوت در تاریخ پزشکی هوانوردی جهان.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "ABB",
    passageEn:
      "Diving through cloud layers at a controlled 4,000 feet per minute, both craft leveled off at ten thousand feet over the fjord. The dense maritime air revitalized the crew's respirations, while Elena confirmed that Dr. Lin's pulmonary distress had dramatically subsided under the increased ambient pressure. Flanked by Norwegian search-and-rescue helicopters, the aircraft lined up with the runway beacon.",
    keywords: [
      { word: "revitalized", meaningFa: "احیا کرد، جان و توان دوباره بخشید", phonetic: "/ˌriːˈvaɪtəlaɪzd/" },
      { word: "pulmonary", meaningFa: "ریوی، مربوط به شش‌ها و دستگاه تنفس", phonetic: "/ˈpʌlmənəri/" },
      { word: "beacon", meaningFa: "چراغ راهنما، فرستنده رادیویی هدایت به باند فرود", phonetic: "/ˈbiːkən/" },
      { word: "subsided", meaningFa: "فروکش کرد، کاهش یافت و آرام گرفت", phonetic: "/səbˈsaɪdɪd/" },
    ],
    question: {
      promptEn: "What positive medical outcome resulted from the descent to ten thousand feet?",
      promptFa: "کاهش ارتفاع به ۱۰ هزار پایی چه نتیجه درمانی مثبتی به همراه داشت؟",
      options: [
        "Dense maritime air revitalized respirations and dramatically relieved Dr. Lin's pulmonary distress",
        "The pilots were able to open the cockpit windows to defog the windshield",
        "The aircraft engines spontaneously reignited without electrical starters",
      ],
      correctIndex: 0,
      hintSnippet: "The dense maritime air revitalized the crew's respirations, while Elena confirmed that Dr. Lin's pulmonary distress had dramatically subsided",
      clueFa: "هوای غلیظ‌تر دریایی تنفس را احیا کرد و تنگی نفس دکتر لین به طرز چشمگیری برطرف شد!",
    },
    choiceA: {
      labelEn: "Guide both aircraft down to a gentle touchdown on Runway 24!",
      labelFa: "هر دو پرنده را برای فرودی بسیار نرم و آرام روی باند شماره ۲۴ هدایت کن!",
      descriptionFa: "پایان نجات معجزه‌آسا با توقفی آرام بر فراز برف‌های نروژ.",
    },
    choiceB: {
      labelEn: "Greet the trauma surgical teams waiting with warm thermal blankets at the hangar!",
      labelFa: "به پیشواز کادر درمان برو که با پتوهای حرارتی جلوی آشیانه منتظر ایستاده‌اند!",
      descriptionFa: "تحویل سالم تمام سرنشینان به پزشکان با لبخند رضایت و افتخار.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "BAA",
    passageEn:
      "Evenes Airfield appeared through the snow squalls, its runway swept clear of ice by jet-powered snowblowers. Flying in tight synchronized tandem, *Valkyrie* touched down first, followed three seconds later by *Icarus IX*. Titanium skids kissed the tarmac with plumes of white friction smoke. Emergency foam tenders raced alongside as both craft rolled to a gentle halt outside the main operations bunker.",
    keywords: [
      { word: "tarmac", meaningFa: "باند آسفالت یا بتنی فرودگاه", phonetic: "/ˈtɑːmæk/" },
      { word: "tenders", meaningFa: "کامیون‌های آتش‌نشانی و امداد اضطراری فرودگاهی", phonetic: "/ˈtendəz/" },
      { word: "skids", meaningFa: "اسکیت‌ها یا پایه‌های فرود تیتانیومی فضاپیما", phonetic: "/skɪdz/" },
      { word: "squalls", meaningFa: "تندبادها و بوران‌های ناگهانی برف", phonetic: "/skwɔːlz/" },
    ],
    question: {
      promptEn: "What vehicles raced alongside the tandem aircraft as they brought the landing to a halt?",
      promptFa: "چه خودروهایی هم‌زمان با توقف دو هواپیما در کنارشان حرکت می‌کردند؟",
      options: [
        "Emergency foam tenders spraying protective mist as they rolled to a halt",
        "Military tanks escorting the craft into blast hangars",
        "Civilian ambulances caught in traffic on the perimeter road",
      ],
      correctIndex: 0,
      hintSnippet: "Emergency foam tenders raced alongside as both craft rolled to a gentle halt outside the main operations bunker",
      clueFa: "ماشین‌های آتش‌نشانی ویژه فرودگاه با پاشیدن فوم محافظ در کنارشان شتافتند تا خطر آتش‌سوزی به صفر برسد!",
    },
    choiceA: {
      labelEn: "Pop the cockpit canopy to embrace Thorne and the civilian scientists in relief!",
      labelFa: "کانوپی کابین را باز کن و تورن و دانشمندان را با اشک شوق و آسودگی در آغوش بگیر!",
      descriptionFa: "پایانی گرم و انسانی برای نبردی نفس‌گیر با سرما و سرعت.",
    },
    choiceB: {
      labelEn: "Deliver the successful mission debrief to the NATO Arctic Rescue Command!",
      labelFa: "گزارش موفقیت صددرصدی عملیات را به فرماندهی امداد ناتو در قطب ارائه کن!",
      descriptionFa: "ثبت رکوردی ماندگار در تاریخ نجات انسان‌ها در شرایط ناممکن.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "BAB",
    passageEn:
      "The pressurized transit sleeve deployed from *Valkyrie's* airlock, latching onto *Icarus IX's* emergency canopy hatch with pneumatic seals. Clad in heated thermal garments, Nathan and Elena personally carried Thorne, Lin and Dahl through the tunnel into the high-tech medical bay of the rescue shuttle, where intravenous warming fluids and hyperbaric oxygen were administered within seconds.",
    keywords: [
      { word: "latching", meaningFa: "چفت شدن، قفل شدن محکم بست‌های مکانیکی", phonetic: "/ˈlætʃɪŋ/" },
      { word: "hyperbaric", meaningFa: "پرفشار، اتاق یا محفظه اکسیژن تحت فشار درمانی", phonetic: "/ˌhaɪpəˈbærɪk/" },
      { word: "intravenous", meaningFa: "وریدی، تزریق مستقیم سرم و دارو به داخل رگ", phonetic: "/ˌɪntrəˈviːnəs/" },
      { word: "garments", meaningFa: "لباس‌ها، پوشاک گرمایشی و حفاظتی ویژه", phonetic: "/ˈɡɑːmənts/" },
    ],
    question: {
      promptEn: "What immediate medical treatments were administered to the rescued crew inside *Valkyrie*?",
      promptFa: "چه اقدامات فوری پزشکی داخل شاتل نجات برای سرنشینان نجات‌یافته انجام شد؟",
      options: [
        "Intravenous warming fluids and hyperbaric oxygen administered within seconds",
        "Cold ice packs applied to prevent fever",
        "Emergency surgical amputations of frostbitten fingers",
      ],
      correctIndex: 0,
      hintSnippet: "where intravenous warming fluids and hyperbaric oxygen were administered within seconds",
      clueFa: "سرم‌های گرمابخش وریدی و اکسیژن پرفشار ظرف چند ثانیه به آنان تزریق شد و همه نجات یافتند!",
    },
    choiceA: {
      labelEn: "Toast mugs of hot, sweet Scandinavian tea with the recovering researchers!",
      labelFa: "لیوان‌های چای داغ و شیرین نروژی را با پژوهشگران نجات‌یافته به سلامتی زندگی بنوشید!",
      descriptionFa: "صفا، محبت و گرمای زندگی پس از بازگشت از لبه پرتگاه مرگ.",
    },
    choiceB: {
      labelEn: "Pilot *Valkyrie* through the northern lights to land safely at Tromsø Hospital heli-pad!",
      labelFa: "شاتل والکری را از میان شفق قطبی عبور بده و روی پد بیمارستان ترومسو فرود بیاور!",
      descriptionFa: "رساندن ایمن بیماران به بهترین مرکز پزشکی قطب شمال.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "BBA",
    passageEn:
      "Sliding across the freezing surface of the Barents Sea on its Kevlar belly skids, *Icarus IX* threw up a fifty-foot spray of saltwater and slush before coming to rest in the lee of the frigate *Otto Sverdrup*. Within ninety seconds, the warship’s heavy crane hooked the lifting harness, hoisting the craft cleanly out of the arctic waters onto the reinforced flight deck. Naval medics rushed forward with heated thermal stretchers. Once the flight deck was clear, Elena landed Valkyrie nearby and joined the rescue party.",
    keywords: [
      { word: "slush", meaningFa: "برفاب، مخلوط آب و یخ شناور روی دریا", phonetic: "/slʌʃ/" },
      { word: "hoisting", meaningFa: "بالا کشیدن، لیفت کردن با جرثقیل سنگین دریایی", phonetic: "/ˈhɔɪstɪŋ/" },
      { word: "reinforced", meaningFa: "تقویت‌شده، دارای استحکام بالا در برابر بار سنگین", phonetic: "/ˌriːɪnˈfɔːst/" },
      { word: "stretchers", meaningFa: "برانکاردها، تخت‌های روان حمل مصدوم", phonetic: "/ˈstretʃəz/" },
    ],
    question: {
      promptEn: "How quickly did the frigate's heavy crane hoist the craft out of the freezing arctic waters?",
      promptFa: "جرثقیل سنگین ناوچه جنگی ظرف چند ثانیه فضاپیما را از آب‌های منجمد بیرون کشید؟",
      options: [
        "Within ninety seconds, hoisting the craft onto the reinforced flight deck",
        "After three hours of diving operations",
        "Only when the tide turned at dawn",
      ],
      correctIndex: 0,
      hintSnippet: "Within ninety seconds, the warship’s heavy crane hooked the lifting harness, hoisting the craft cleanly out of the arctic waters",
      clueFa: "ظرف فقط ۹۰ ثانیه با جرثقیل غول‌پیکر از آب بیرون کشیده و روی عرشه پرواز گذاشته شد!",
    },
    choiceA: {
      labelEn: "Step onto the warship’s flight deck to salutes from two hundred cheering naval sailors!",
      labelFa: "در میان ادای احترام و هلهله دویست ملوان دلاور نیروی دریایی روی عرشه قدم بگذار!",
      descriptionFa: "لحظه باشکوهی از نجات جان انسان‌ها با همکاری شجاعانه ارتش و علم.",
    },
    choiceB: {
      labelEn: "Share hot soup in the ship’s wardroom with Captain Sverdrup and the rescued crew!",
      labelFa: "در سالن غذاخوری ناو با ناخدا و سرنشینان نجات‌یافته سوپ داغ میل کن!",
      descriptionFa: "گرما و صمیمیت پس از ماموریتی سرشار از شجاعت و فداکاری.",
    },
  },
  {
    stepNumber: 4,
    pathCode: "BBB",
    passageEn:
      "The massive multi-year ice floe proved as solid as granite. The parachute settled over the white expanse, and Nathan deployed inflatable orange thermal igloos around the craft within three minutes. Inside the insulated shelter, heated by catalytic propane warmers, Thorne, Lin and Dahl wrapped in down parkas enjoyed steaming rations of reindeer stew, laughing together while waiting for the arrival of the rescue hovercraft.",
    keywords: [
      { word: "igloos", meaningFa: "ایگلوها، پناهگاه‌های گنبدی شکل قطبی", phonetic: "/ˈɪɡluːz/" },
      { word: "catalytic", meaningFa: "کاتالیزوری، بدون شعله مستقیم و ایمن از نظر گاز سمی", phonetic: "/ˌkætəˈlɪtɪk/" },
      { word: "hovercraft", meaningFa: "هاورکرافت، شناور هواناو که روی بالشتک هوا حرکت می‌کند", phonetic: "/ˈhɒvəkrɑːft/" },
      { word: "expanse", meaningFa: "پهنه گسترده، دشت وسیع برف و یخ", phonetic: "/ɪkˈspæns/" },
    ],
    question: {
      promptEn: "What meal did the rescued crew enjoy inside the heated thermal igloo on the ice floe?",
      promptFa: "سرنشینان نجات‌یافته داخل ایگلوی گرم روی تخته‌یخ چه غذای لذیذی خوردند؟",
      options: [
        "Steaming rations of reindeer stew while laughing together",
        "Dry hardtack biscuits and cold melted snow",
        "Military dehydrated emergency glucose bars",
      ],
      correctIndex: 0,
      hintSnippet: "wrapped in down parkas enjoyed steaming rations of reindeer stew, laughing together",
      clueFa: "در حالی که لباس‌های گرم پوشیده بودند، خوراک داغ و سنتی رین‌دیر خوردند و با خنده خاطره گفتند!",
    },
    choiceA: {
      labelEn: "Wave flares toward the twin searchlights of the approaching Arctic hovercraft!",
      labelFa: "مشعل‌های نجات را به سوی نورافکن‌های هاورکرافت در حال نزدیک‌شدن تکان بده!",
      descriptionFa: "پایان شیرین و دلگرم‌کننده عملیات نجات روی پهنه سپید قطب.",
    },
    choiceB: {
      labelEn: "Take a commemorative team photograph beneath the dancing green aurora borealis!",
      labelFa: "یک عکس یادگاری دسته‌جمعی زیر رقص مسحورکننده شفق قطبی ثبت کن!",
      descriptionFa: "تصویری ماندگار از لبخند شجاعت و دوستی در سردترین نقطه زمین.",
    },
  },

  // STEP 5 (16 nodes: AAAA to BBBB)
  {
    stepNumber: 5,
    pathCode: "AAAA",
    passageEn:
      "On the military tarmac of Tromsø Air Station, four thousand airmen, scientists, and citizens erupted into thunderous applause as the composite tandem aircraft came to a halt. The King of Norway personally stepped forward, presenting Commander Mercer and Dr. Rostova with the St. Olav’s Cross with Swords for conducting the highest-altitude rescue in human aviation history.",
    keywords: [
      { word: "airmen", meaningFa: "همافران، پرسنل و خلبانان نیروی هوایی", phonetic: "/ˈeəmən/" },
      { word: "swords", meaningFa: "شمشیرها (نشان نظامی شجاعت و فداکاری)", phonetic: "/sɔːdz/" },
      { word: "tarmac", meaningFa: "باند فرودگاه و محوطه پرواز", phonetic: "/ˈtɑːmæk/" },
      { word: "aviation", meaningFa: "هوانوردی، صنعت و هنر پرواز در آسمان", phonetic: "/ˌeɪviˈeɪʃn/" },
    ],
    question: {
      promptEn: "What highest medal of valor did the King of Norway confer upon Nathan and Elena?",
      promptFa: "پادشاه نروژ چه مدال شجاعت عالی را به نیتن و النا اهدا کرد؟",
      options: [
        "The St. Olav’s Cross with Swords for the highest-altitude rescue in aviation history",
        "The Polar Medal for maritime navigation",
        "A ceremonial golden ski trophy from Oslo",
      ],
      correctIndex: 0,
      hintSnippet: "presenting Commander Mercer and Dr. Rostova with the St. Olav’s Cross with Swords for conducting the highest-altitude rescue in human aviation history",
      clueFa: "بالاترین نشان یعنی 'صلیب سنت اولاف با شمشیرها' را به خاطر انجام مرتفع‌ترین عملیات نجات تاریخ هوانوردی به آنها تقدیم کرد!",
    },
    choiceA: {
      labelEn: "Salute the royal guard and embrace your crew under the cheering banners of Tromsø!",
      labelFa: "به گارد سلطنتی احترام بگذار و همرزمانت را زیر پرچم‌های هلهله‌کنان در آغوش بگیر!",
      descriptionFa: "پایانی پرافتخار، شکوهمند و الهام‌بخش در قلب قطب شمال.",
    },
    choiceB: {
      labelEn: "Toast a goblet of spiced aquavit with Thorne and the grateful scientists!",
      labelFa: "یک جام نوشیدنی سنتی را با تورن و دانشمندان نجات‌یافته به سلامتی بنوشید!",
      descriptionFa: "جشنی صمیمی و گرم پس از فرود آوردن معجزه از آسمان.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "AAAB",
    passageEn:
      "Arresting cables safely snagged *Valkyrie* and *Icarus IX*, arresting forty tons of supersonic composite mass in under four hundred feet with absolute precision. Flight engineers cheered across the hangar, marveling that not a single frame structural crack was detected on either craft. The tandem recovery technique was immediately adopted into international space agency safety manuals.",
    keywords: [
      { word: "snagged", meaningFa: "به دام انداخت، قلاب کرد و مهار نمود", phonetic: "/snæɡd/" },
      { word: "structural", meaningFa: "سازه‌ای، مربوط به استحکام اسکلت هواپیما", phonetic: "/ˈstrʌktʃərəl/" },
      { word: "manuals", meaningFa: "کتابچه‌های راهنمای فنی و شیوه‌نامه‌های رسمی", phonetic: "/ˈmænjuəlz/" },
      { word: "technique", meaningFa: "تکنیک، فن و روش مهندسی پیشرفته", phonetic: "/tekˈniːk/" },
    ],
    question: {
      promptEn: "How was the newly proven tandem recovery technique preserved for the future?",
      promptFa: "روش نجات پرواز هماهنگ دوبله چگونه برای آینده جاودانه و ماندگار شد؟",
      options: [
        "It was immediately adopted into international space agency safety manuals worldwide",
        "It was kept classified by the military and never published",
        "It was discarded due to excessive runway repair expenses",
      ],
      correctIndex: 0,
      hintSnippet: "The tandem recovery technique was immediately adopted into international space agency safety manuals",
      clueFa: "بلافاصله وارد تمام کتابچه‌های ایمنی و استانداردهای رسمی آژانس‌های فضایی جهان شد!",
    },
    choiceA: {
      labelEn: "Sign the official flight safety amendment at the European Space Agency headquarters!",
      labelFa: "اصلاحیه رسمی ایمنی پروازهای فضایی را در مقر آژانس فضایی اروپا امضا کن!",
      descriptionFa: "تضمین نجات جان فضانوردان آینده با پروتکل‌های جدید این عملیات.",
    },
    choiceB: {
      labelEn: "Share a warm bear-hug with the chief flight safety engineer on the runway!",
      labelFa: "مهندس ارشد ایمنی پرواز را روی باند با خنده و شادمانی در آغوش بگیر!",
      descriptionFa: "لحظه غرور مشترک مهندسان و خلبانان پس از موفقیتی صددرصدی.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "AABA",
    passageEn:
      "After Valkyrie escorted him down the glide slope and handed over to two F-35 fighters, Thorne touched down with pinpoint grace on Runway 06, while *Valkyrie* circled overhead like a protective eagle. When the engines finally wound down, Thorne knelt on the tarmac and kissed the snow, looking up at *Valkyrie* with tearful gratitude. Mercer signaled from the cockpit: 'Welcome home, Marcus. No one gets left behind.'",
    keywords: [
      { word: "pinpoint", meaningFa: "بسیار دقیق، نقطه‌ای و با نهایت ظرافت", phonetic: "/ˈpɪnpɔɪnt/" },
      { word: "grace", meaningFa: "وقار، نرمی و زیبایی در حرکت", phonetic: "/ɡreɪs/" },
      { word: "escorted", meaningFa: "همراهی و محافظت شد" },
      { word: "wound down", meaningFa: "به‌تدریج از حرکت ایستادند" },
    ],
    question: {
      promptEn: "What memorable motto did Nathan radio to Marcus Thorne as the engines wound down?",
      promptFa: "نیتن بعد از خاموش شدن موتورها چه شعار جاودانی را از طریق بی‌سیم به مارکوس تورن گفت؟",
      options: [
        "'Welcome home, Marcus. No one gets left behind.'",
        "'Mission accomplished; remember to refuel the tanks'",
        "'Next time, check your tire pressure before flying'",
      ],
      correctIndex: 0,
      hintSnippet: "Mercer signaled from the cockpit: 'Welcome home, Marcus. No one gets left behind.'",
      clueFa: "گفت: 'به خانه خوش آمدی مارکوس. هیچ‌کس در آسمان جا نمی‌ماند!'",
    },
    choiceA: {
      labelEn: "Step down the ladder to greet Thorne under the flashes of international press cameras!",
      labelFa: "از پلکان فضاپیما پایین بیا و جلوی دوربین‌های خبری جهان دست تورن را بفشار!",
      descriptionFa: "ثبت تصویری ماندگار از رفاقت و شجاعت واقعی خلبانان.",
    },
    choiceB: {
      labelEn: "Toast steaming mugs of black coffee inside the heated flight debrief room!",
      labelFa: "در اتاق استراحت خلبانان لیوان‌های قهوه داغ را به سلامتی بازگشت به هم بزنید!",
      descriptionFa: "صفای رفاقت در آرامش پس از ساعت‌ها اضطراب و هیجان.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "AABB",
    passageEn:
      "Elena alerted the hospital before the two aircraft landed. At Tromsø University Hospital, the aeromedical trauma team completed full body scans of all three crew members. Thanks to Elena’s split-second decisions at 30,000 meters, not a single permanent neurologic or respiratory deficit was detected. Dr. Sarah Lin was sitting up in bed, sipping broth and laughing with her family as Elena and Nathan walked in to celebrate.",
    keywords: [
      { word: "neurologic", meaningFa: "عصبی، مربوط به مغز و رشته‌های عصبی", phonetic: "/ˌnjʊərəˈlɒdʒɪk/" },
      { word: "deficit", meaningFa: "نقص، کمبود یا آسیب ماندگار در بافت‌ها", phonetic: "/ˈdefɪsɪt/" },
      { word: "scans", meaningFa: "اسکن‌های رادیولوژی و توموگرافی مغناطیسی", phonetic: "/skænz/" },
      { word: "respiratory", meaningFa: "تنفسی، وابسته به شش‌ها و مجاری تنفس", phonetic: "/rəˈspɪrətri/" },
    ],
    question: {
      promptEn: "What was the miraculous medical outcome confirmed by the university hospital scans?",
      promptFa: "اسکن‌های کامل بیمارستان دانشگاهی چه نتیجه معجزه‌آسایی را تایید کردند؟",
      options: [
        "Not a single permanent neurologic or respiratory deficit was detected in any crew member",
        "Extensive lung surgery was urgently required for all three",
        "The pilots would have to permanently retire from flying",
      ],
      correctIndex: 0,
      hintSnippet: "Thanks to Elena’s split-second decisions at 30,000 meters, not a single permanent neurologic or respiratory deficit was detected",
      clueFa: "حتی یک آسیب یا نقص ماندگار عصبی یا ریوی در هیچ‌یک از سرنشینان دیده نشد و همه کاملاً سالم بودند!",
    },
    choiceA: {
      labelEn: "Sign the final hospital discharge papers with a warm, joyful smile!",
      labelFa: "برگه‌های ترخیص سلامت بیماران را با لبخندی سرشار از شوق امضا کن!",
      descriptionFa: "پایانی شیرین که مزد مهارت و شجاعت پزشکان پرواز را داد.",
    },
    choiceB: {
      labelEn: "Hold hands with Dr. Lin and her family in heartfelt mutual gratitude!",
      labelFa: "دست در دست دکتر لین و خانواده‌اش با سپاسگزاری و اشک شوق بگذارید!",
      descriptionFa: "دیدن لبخند زندگی در چشمان بیمارانی که تا مرز مرگ رفتند و بازگشتند.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "ABAA",
    passageEn:
      "Elena monitored Lin until they landed in Tromsø. Months later, the peer-reviewed paper documenting Elena's 'Stratospheric Robotic Thoracostomy at Mach 2' was published in The New England Journal of Medicine. The technological breakthrough demonstrated that remote telemedicine could save human lives in the most hostile environments imaginable, from suborbital scramjets to future lunar and Martian colonies.",
    keywords: [
      { word: "thoracostomy", meaningFa: "توراکوستومی (جراحی سوراخ کردن قفسه سینه برای تخلیه هوا)", phonetic: "/ˌθɔːrəˈkɒstəmi/" },
      { word: "telemedicine", meaningFa: "پزشکی از راه دور با هدایت رباتیک و داده‌های اینترنتی", phonetic: "/ˌtelɪˈmedɪsn/" },
      { word: "hostile", meaningFa: "خشن، ناسازگار با حیات و بسیار خطرناک", phonetic: "/ˈhɒstaɪl/" },
      { word: "peer-reviewed", meaningFa: "داوری‌شده توسط دانشمندان مستقل همتا", phonetic: "/ˌpɪə rɪˈvjuːd/" },
    ],
    question: {
      promptEn: "What broader applications did Elena's published telemedicine breakthrough inspire?",
      promptFa: "مقاله علمی پیرامون این جراحی رباتیک چه کاربردهای گسترده‌تری را نوید داد؟",
      options: [
        "Saving human lives in extreme environments, from suborbital flights to lunar and Mars colonies",
        "Automating commercial dentistry in large cities",
        "Replacing all nurses in terrestrial municipal clinics",
      ],
      correctIndex: 0,
      hintSnippet: "demonstrated that remote telemedicine could save human lives in the most hostile environments imaginable, from suborbital scramjets to future lunar and Martian colonies",
      clueFa: "نجات جان انسان‌ها در سخت‌ترین شرایط کیهانی، از پروازهای مافوق‌صوت گرفته تا پایگاه‌های ماه و مریخ!",
    },
    choiceA: {
      labelEn: "Inaugurate the Global Aerospace Telemedicine Training Center at Tromsø!",
      labelFa: "مرکز جهانی آموزش پزشکی از راه دور هوافضا را در ترومسو افتتاح کن!",
      descriptionFa: "تربیت نسل نوین پزشکان پرواز برای ایستگاه‌های فضایی آینده.",
    },
    choiceB: {
      labelEn: "Deliver the keynote address at the World Health Assembly in Geneva!",
      labelFa: "خطابه اصلی مجمع جهانی بهداشت در ژنو را در حضور دانشمندان دنیا ایراد کن!",
      descriptionFa: "تجلیل جهانی از نبوغ پزشکی که مرزهای جراحی را در آسمان درنوردید.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "ABAB",
    passageEn:
      "After sending the telemetry for review, Elena received an invitation to Geneva. Surrounded by sixty cheering aerospace doctors at the Geneva Medical Symposium, Elena presented the 3D telemetry footage of the emergency valve relief. At the larger awards ceremony that evening, the medical jury voted unanimously to award her the Hippocrates Astronautical Medal, celebrating a triumph that proved compassion and precision can conquer the cold vacuum of the upper stratosphere.",
    keywords: [
      { word: "astronautical", meaningFa: "فضانوردی، وابسته به علوم پروازهای فضایی", phonetic: "/ˌæstrəˈnɔːtɪkl/" },
      { word: "symposium", meaningFa: "همایش تخصصی پزشکان و دانشمندان برجسته", phonetic: "/sɪmˈpəʊziəm/" },
      { word: "compassion", meaningFa: "مهربانی، ازخودگذشتگی و شفقت بی‌دریغ", phonetic: "/kəmˈpæʃn/" },
      { word: "jury", meaningFa: "هیئت داوران علمی و اعطای جوایز", phonetic: "/ˈdʒʊəri/" },
    ],
    question: {
      promptEn: "What prestigious international award was conferred upon Dr. Elena Rostova in Geneva?",
      promptFa: "چه مدال معتبر بین‌المللی در ژنو به دکتر النا روستووا اعطا شد؟",
      options: [
        "The Hippocrates Astronautical Medal for precision aerospace lifesaving",
        "The Olympic Gold Medal in high jumping",
        "An honorary certificate from the French Maritime Society",
      ],
      correctIndex: 0,
      hintSnippet: "At the larger awards ceremony that evening, the medical jury voted unanimously to award her the Hippocrates Astronautical Medal",
      clueFa: "مدال معتبر 'بقراط فضانوردی' را به پاس نجات معجزه‌آسا با دقت علمی دریافت کرد!",
    },
    choiceA: {
      labelEn: "Raise the golden medal high to standing ovations from two thousand world surgeons!",
      labelFa: "مدال طلایی را در میان تشویق ایستاده دو هزار جراح برتر دنیا بالای سر ببر!",
      descriptionFa: "افتخاری ماندگار برای علم پزشکی و بانوان پیشگام هوافضا.",
    },
    choiceB: {
      labelEn: "Clink flutes of sparkling cider with Nathan on the terrace overlooking Lake Geneva!",
      labelFa: "با نیتن در تراس مشرف به دریاچه ژنو به سلامتی این پیروزی بزرگ جام بنوشید!",
      descriptionFa: "آرامش و شادمانی دو قهرمان در شبی خاطره‌انگیز و زیبا.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "ABBA",
    passageEn:
      "Touchdown on Runway 24 was so gentle that the cabin coffee mugs scarcely rattled. Ground crews in neon parkas swarmed the aircraft with thermal duvets and hot soups, while the flight recorders were safely cataloged. Thorne and both scientists stepped down onto the tarmac arm in arm with their rescuers, looking back at *Icarus IX* with awe at the engineering marvel that brought them home.",
    keywords: [
      { word: "duvets", meaningFa: "پتوهای گرم و پر قوی مخصوص سرمای قطب", phonetic: "/ˈduːveɪz/" },
      { word: "rattled", meaningFa: "تکان خورد، لرزید و صدا داد", phonetic: "/ˈrætld/" },
      { word: "cataloged", meaningFa: "ثبت و بایگانی شد با دقت کامل", phonetic: "/ˈkætəlɒɡd/" },
      { word: "touchdown", meaningFa: "لمس چرخ‌ها با زمین، لحظه فرود آمدن هواپیما", phonetic: "/ˈtʌtʃdaʊn/" },
    ],
    question: {
      promptEn: "How smooth was the final landing of the damaged aircraft on Runway 24?",
      promptFa: "فرود نهایی هواپیمای آسیب‌دیده روی باند ۲۴ چقدر نرم و آرام بود؟",
      options: [
        "So gentle that the cabin coffee mugs scarcely rattled",
        "Extremely rough, destroying all landing gear wheels",
        "It skidded off into the adjacent snowdrifts",
      ],
      correctIndex: 0,
      hintSnippet: "Touchdown on Runway 24 was so gentle that the cabin coffee mugs scarcely rattled",
      clueFa: "آن‌قدر نرم بود که حتی فنجان‌های قهوه داخل کابین هم تکان نخوردند!",
    },
    choiceA: {
      labelEn: "Pose with the rescue crew and pilots for the historic front-page international photograph!",
      labelFa: "با تمام کادر پرواز و نجات‌یافتگان برای عکس صفحه اول روزنامه‌های جهان بایستید!",
      descriptionFa: "ثبت تصویری از نجات معجزه‌آسایی که الهام‌بخش میلیون‌ها انسان شد.",
    },
    choiceB: {
      labelEn: "Step into the cozy airport hangar lounge to savor warm cinnamon buns and hot tea!",
      labelFa: "به سالن گرم فرودگاه بیا و شیرینی دارچینی تازه و چای داغ نروژی میل کن!",
      descriptionFa: "پایانی شیرین، خودمانی و دلچسب پس از ساعت‌ها سرمای مرگبار.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "ABBB",
    passageEn:
      "At the entrance of the Tromsø trauma hangar, forty emergency physicians and paramedics greeted the incoming stretcher with joyous cheers. Dr. Sarah Lin was enveloped in warm heated woolens, her vitals completely normalized. She gripped Elena's hand with tearful affection: 'You did not merely fix my lung at twenty miles high; you taught me that human courage has no ceiling.'",
    keywords: [
      { word: "paramedics", meaningFa: "تکنسین‌های فوریت‌های پزشکی و امدادگران اورژانس", phonetic: "/ˌpærəˈmedɪks/" },
      { word: "woolens", meaningFa: "پوشاک ضخیم پشمی و گرمابخش", phonetic: "/ˈwʊlənz/" },
      { word: "ceiling", meaningFa: "سقف پرواز (در اینجا مجازاً یعنی مرز و محدودیت برای شجاعت)", phonetic: "/ˈsiːlɪŋ/" },
      { word: "vitals", meaningFa: "علائم حیاتی" },
    ],
    question: {
      promptEn: "What profound words did Dr. Sarah Lin say to Elena at the hangar entrance?",
      promptFa: "دکتر سارا لین در ورودی آشیانه چه جمله پرمفهوم و زیبایی به النا گفت؟",
      options: [
        "'You did not merely fix my lung at twenty miles high; you taught me that human courage has no ceiling.'",
        "'Please make sure my luggage is unloaded from the tail compartment.'",
        "'I will never fly in an experimental suborbital plane again.'",
      ],
      correctIndex: 0,
      hintSnippet: "'You did not merely fix my lung at twenty miles high; you taught me that human courage has no ceiling.'",
      clueFa: "گفت: 'تو فقط ریه من رو در ارتفاع ۳۰ کیلومتری نجات ندادی؛ به من یاد دادی که شجاعت انسان هیچ سقفی نداره!'",
    },
    choiceA: {
      labelEn: "Embrace Dr. Lin with warm tears under the gentle hospital lights!",
      labelFa: "دکتر لین را با اشک شوق و صمیمیت در آغوش بگیر!",
      descriptionFa: "پایانی سرشار از عاطفه و مهربانی راستین انسانی.",
    },
    choiceB: {
      labelEn: "Walk out into the crisp arctic air with Nathan, knowing you changed a life forever!",
      labelFa: "با نیتن به هوای پاک قطب قدم بگذار؛ با این یقین که جان انسانی را جاودانه نجات دادی!",
      descriptionFa: "غرور و آرامش درونی دو ناجی بزرگ تاریخ هوانوردی.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BAAA",
    passageEn:
      "Nathan opened the canopy and embraced all three survivors. Before a battery of international television cameras at Evenes, Commander Nathan Mercer and astronaut Marcus Thorne raised their joined hands in victory. The mission demonstrated that the newly established United Arctic Pararescue command could reach any suborbital or commercial distress craft within twelve minutes anywhere between Greenland and Franz Josef Land.",
    keywords: [
      { word: "battery", meaningFa: "مجموعه متراکم، ردیف فشرده‌ای از دوربین‌های خبرنگاران", phonetic: "/ˈbætəri/" },
      { word: "distress", meaningFa: "وضعیت اضطرار، سانحه مرگبار هوایی یا دریایی", phonetic: "/dɪˈstres/" },
      { word: "demonstrated", meaningFa: "به اثبات رساند، عملاً نشان داد", phonetic: "/ˈdemənstreɪtɪd/" },
      { word: "command", meaningFa: "فرماندهی" },
    ],
    question: {
      promptEn: "What response capability was proven by the United Arctic Pararescue command?",
      promptFa: "چه قابلیت شگفت‌انگیزی برای یگان امداد قطبی در این عملیات به اثبات رسید؟",
      options: [
        "Reaching any suborbital or distress craft within twelve minutes across the Arctic",
        "Building polar airstrips within twenty-four hours using frozen seawater",
        "Operating without satellite communication for thirty days",
      ],
      correctIndex: 0,
      hintSnippet: "could reach any suborbital or commercial distress craft within twelve minutes anywhere between Greenland and Franz Josef Land",
      clueFa: "رسیدن به هر پرنده دچار سانحه ظرف ۱۲ دقیقه در کل پهنه قطب شمال به اثبات رسید!",
    },
    choiceA: {
      labelEn: "Accept the International Aeronautical Federation Gold Trophy on behalf of the team!",
      labelFa: "تندیس طلایی فدراسیون بین‌المللی هوانوردی را به نمایندگی از تیم دریافت کن!",
      descriptionFa: "ثبت درخشان‌ترین نام در تاریخ عملیات‌های نجات هوایی جهان.",
    },
    choiceB: {
      labelEn: "Raise a celebratory glass of sparkling cider with the air base mechanics and engineers!",
      labelFa: "با مکانیک‌ها و مهندسان پرواز پایگاه به سلامتی این شاهکار جشن بگیرید!",
      descriptionFa: "تجلیل از زحمتکشان گمنامی که این پرنده‌های آهنین را سرپا نگه می‌دارند.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BAAB",
    passageEn:
      "In the NATO Arctic Operations command room, the high-resolution flight recorder footage was analyzed by seventy senior generals and aerospace engineers. The data confirmed zero structural damage to *Valkyrie* during the Mach 2.5 tandem tow. The Supreme Commander declared the mission 'the single greatest textbook demonstration of precision aeromedical extraction ever executed.'",
    keywords: [
      { word: "textbook", meaningFa: "نمونه بی‌نقص و آموزنده، در حد کتاب‌های درسی استاندارد", phonetic: "/ˈtekstbʊk/" },
      { word: "footage", meaningFa: "فیلم ضبط‌شده، تصاویر ویدئویی مستند", phonetic: "/ˈfʊtɪdʒ/" },
      { word: "supreme", meaningFa: "فرمانده عالی‌رتبه کل، ارشدترین مقام", phonetic: "/suːˈpriːm/" },
      { word: "extraction", meaningFa: "عملیات نجات و بیرون کشیدن مصدوم از مهلکه", phonetic: "/ɪkˈstrækʃn/" },
    ],
    question: {
      promptEn: "How did the NATO Supreme Commander describe the Mach 2.5 tandem extraction mission?",
      promptFa: "فرمانده کل ناتو عملیات بیرون کشیدن در سرعت ۲.۵ ماخ را چگونه توصیف کرد؟",
      options: [
        "'The single greatest textbook demonstration of precision aeromedical extraction ever executed'",
        "'A dangerous gamble that should never be repeated under any circumstances'",
        "'A routine exercise with expected technical outcomes'",
      ],
      correctIndex: 0,
      hintSnippet: "The Supreme Commander declared the mission 'the single greatest textbook demonstration of precision aeromedical extraction ever executed.'",
      clueFa: "آن را 'بزرگ‌ترین و بی‌نقص‌ترین نمونه عملیات امداد هوایی تاریخ' نامید!",
    },
    choiceA: {
      labelEn: "Publish the operational tactics in the international military aerospace doctrine!",
      labelFa: "شیوه‌نامه این تاکتیک نوین را به عنوان سند آموزشی در دکترین هوانوردی جهان ثبت کن!",
      descriptionFa: "آموزش روش‌های نوین نجات به تمام خلبانان آینده جهان.",
    },
    choiceB: {
      labelEn: "Sign the honorary command guestbook with a humble, grateful reflection!",
      labelFa: "دفتر یادبود فرماندهی را با دست‌نوشته‌ای فروتنانه و سرشار از سپاس امضا کن!",
      descriptionFa: "ثبت پیامی ماندگار از خلبانی که فداکاری را بر آسایش ترجیح داد.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BABA",
    passageEn:
      "Inside the warm, wood-paneled lounge of the Tromsø Air Base, Thorne, Lin, Mercer, and Rostova sat around a crackling hearth with steaming mugs of Scandinavian blueberry tea. Laughing over the memory of the flat spin and the frantic transfer through the sleeve, they forged a bond of lifelong camaraderie that transcended nations, borders, and danger.",
    keywords: [
      { word: "hearth", meaningFa: "شومینه، آتشدان گرم خانوادگی و صمیمی", phonetic: "/hɑːθ/" },
      { word: "camaraderie", meaningFa: "رفاقت، یکدلی و پیوند برادرانه و خواهرانه", phonetic: "/ˌkæməˈrɑːdəri/" },
      { word: "wood-paneled", meaningFa: "دارای دیوارپوش چوبی سنتی و شیک", phonetic: "/ˈwʊd pænld/" },
      { word: "transcended", meaningFa: "فراتر رفت، از تمام مرزها و موانع عبور کرد", phonetic: "/trænˈsendɪd/" },
    ],
    question: {
      promptEn: "What warm drink did the four comrades enjoy around the crackling fireplace?",
      promptFa: "چهار همرزم دور شومینه پایگاه چه نوشیدنی گرم و دلپذیری نوشیدند؟",
      options: [
        "Steaming mugs of Scandinavian blueberry tea",
        "Ice-cold polar glacier meltwater",
        "Black espresso with synthetic sweeteners",
      ],
      correctIndex: 0,
      hintSnippet: "sat around a crackling hearth with steaming mugs of Scandinavian blueberry tea",
      clueFa: "لیوان‌های چای داغ و معطر تمشک قطبی را دور شعله‌های شومینه میل کردند و از خاطرات گفتند!",
    },
    choiceA: {
      labelEn: "Clink your ceramic mugs together in a heartfelt toast to life, courage, and friendship!",
      labelFa: "ماگ‌های سفالی چای را به سلامتی زندگی، شجاعت و دوستی به هم بزنید!",
      descriptionFa: "پایانی صمیمی، گرمابخش و لبریز از آرامش خاطر.",
    },
    choiceB: {
      labelEn: "Pledge to meet every winter in Tromsø to celebrate the anniversary of their rescue!",
      labelFa: "عهد ببندید هر زمستان در ترومسو برای سالگرد این نجات تاریخی دور هم جمع شوید!",
      descriptionFa: "پیمانی ماندگار میان یارانی که با شجاعت سرنوشت را دگرگون کردند.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BABB",
    passageEn:
      "The rescue shuttle *Valkyrie* touched down on the reinforced flight deck of Tromsø Regional Medical Center. Paramedics efficiently transferred all three survivors to state-of-the-art observation suites. Standing on the rooftop helipad as the northern lights painted emerald curtains across the polar sky, Nathan smiled at Elena: 'Another night, another impossible miracle.'",
    keywords: [
      { word: "suites", meaningFa: "اتاق‌های مجهز و مستقل بیمارستانی", phonetic: "/swiːts/" },
      { word: "helipad", meaningFa: "پد فرود بالگرد و فضاپیما روی پشت‌بام", phonetic: "/ˈhelipæd/" },
      { word: "miracle", meaningFa: "معجزه، رویدادی شگفت‌انگیز و نجات‌بخش", phonetic: "/ˈmɪrəkl/" },
      { word: "curtains", meaningFa: "پرده‌های مواج نور شفق قطبی در افق", phonetic: "/ˈkɜːtnz/" },
    ],
    question: {
      promptEn: "What poetic reflection did Nathan share with Elena on the rooftop helipad?",
      promptFa: "نیتن روی پد بالگرد پشت‌بام چه جمله دلنشین و صمیمانه‌ای به النا گفت؟",
      options: [
        "'Another night, another impossible miracle.'",
        "'Make sure the mechanics check the tire pressure before dawn.'",
        "'We should charge the space agency double for fuel expenses.'",
      ],
      correctIndex: 0,
      hintSnippet: "Nathan smiled at Elena: 'Another night, another impossible miracle.'",
      clueFa: "با لبخند به النا گفت: 'یک شب دیگر، و یک معجزه ناممکن دیگر!'",
    },
    choiceA: {
      labelEn: "Watch the glowing green aurora dance above the silent fjords in quiet serenity!",
      labelFa: "رقص نورهای شفق قطبی را بر فراز آبدره‌های خاموش در آرامشی ابدی تماشا کن!",
      descriptionFa: "پایانی شاعرانه، رویایی و سرشار از آسودگی پس از نبردی سخت با مرگ.",
    },
    choiceB: {
      labelEn: "Walk down into the warm hospital cafeteria to celebrate with hot waffles and sweet berries!",
      labelFa: "به بوفه گرم بیمارستان بیا تا با وافل داغ و توت‌فرنگی جشن پایان عملیات را بگیرید!",
      descriptionFa: "لذت بردن از لحظه‌های ساده زندگی در کنار همکارانی فداکار.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BBAA",
    passageEn:
      "On the flight deck of the frigate *Otto Sverdrup*, two hundred sailors snapped to attention, saluting Commander Mercer and Dr. Rostova with roaring cheers. Captain Sverdrup stepped forward, presenting Nathan with the ship's honorary naval pennant: 'In forty years at sea, I have never witnessed valor like yours in the sky.' Outside, the arctic swell broke gently against the hull as the ship turned toward port.",
    keywords: [
      { word: "pennant", meaningFa: "پرچم سه گوش افتخار ناوبری یا نظامی", phonetic: "/ˈpenənt/" },
      { word: "valor", meaningFa: "شجاعت، دلاوری و رشادت در برابر خطر", phonetic: "/ˈvælə(r)/" },
      { word: "swell", meaningFa: "موج‌های بلند و ملایم اقیانوس بدون شکستن کف", phonetic: "/swel/" },
      { word: "snapped", meaningFa: "خبردار ایستادند با احترام نظامی محکم و آنی", phonetic: "/snæpt/" },
    ],
    question: {
      promptEn: "What token of admiration did Captain Sverdrup present to Commander Mercer?",
      promptFa: "ناخدا اسوردروپ چه نشان احترامی به فرمانده مرسر تقدیم کرد؟",
      options: [
        "The ship's honorary naval pennant, praising their peerless valor in the sky",
        "An antique brass sextant from the ship's bridge",
        "A wool naval pea-coat embroidered with golden anchors",
      ],
      correctIndex: 0,
      hintSnippet: "presenting Nathan with the ship's honorary naval pennant: 'In forty years at sea, I have never witnessed valor like yours in the sky.'",
      clueFa: "پرچم سه گوش افتخار ناو را تقدیم کرد و گفت در ۴۰ سال دریانوردی چنین شجاعتی در آسمان ندیده است!",
    },
    choiceA: {
      labelEn: "Dip the naval pennant in salute to the brave crew of the frigate!",
      labelFa: "پرچم ناو را به نشانه ادای احترام متقابل به ملوانان دلاور فرود آور!",
      descriptionFa: "پیوند شکوهمند نیروی دریایی و امدادگران هوایی.",
    },
    choiceB: {
      labelEn: "Gather for hot cocoa in the ship’s officer mess with the rescued astronauts!",
      labelFa: "با فضانوردان نجات‌یافته در سالن افسران ناو به صرف کاکائوی داغ بنشینید!",
      descriptionFa: "پایانی شاد، صمیمانه و پرخاطره روی امواج اقیانوس منجمد شمالی.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BBAB",
    passageEn:
      "In the cozy wardroom of the warship, Captain Sverdrup, Nathan, Elena, and the three rescued crew clinked porcelain mugs of rich fish chowder. The warmth of the soup and the laughter of the officers dispelled all lingering traces of the stratospheric cold. Thorne leaned back with a contented grin: 'Gentlemen, I think that is enough scramjet testing for one lifetime; tomorrow, I buy everyone dinner in Oslo!'",
    keywords: [
      { word: "chowder", meaningFa: "چودر، سوپ غلیظ و مقوی ماهی و خامه سنتی", phonetic: "/ˈtʃaʊdə(r)/" },
      { word: "dispelled", meaningFa: "پراکنده ساخت، زدود و از بین برد", phonetic: "/dɪˈspeld/" },
      { word: "wardroom", meaningFa: "اتاق غذاخوری و گردهمایی افسران ارشد ناو", phonetic: "/ˈwɔːdruːm/" },
      { word: "contented", meaningFa: "راضی، خوشحال و در کمال آسودگی خاطر", phonetic: "/kənˈtentɪd/" },
    ],
    question: {
      promptEn: "What humorous declaration did pilot Thorne make over bowls of hot fish chowder?",
      promptFa: "خلبان تورن کنار کاسه‌های سوپ غلیظ ماهی چه شوخی دلنشینی به زبان آورد؟",
      options: [
        "'That is enough scramjet testing for one lifetime; tomorrow, I buy everyone dinner in Oslo!'",
        "'I am immediately enrolling in advanced commercial submarine school'",
        "'We should build an exact duplicate of Icarus IX by next Friday'",
      ],
      correctIndex: 0,
      hintSnippet: "'Gentlemen, I think that is enough scramjet testing for one lifetime; tomorrow, I buy everyone dinner in Oslo!'",
      clueFa: "با خنده گفت: 'دیگه تست موتورهای اسکرام‌جت برای کل عمرم بس بود؛ فردا شام همه در اسلو مهمون منید!'",
    },
    choiceA: {
      labelEn: "Clink mugs of chowder in unanimous laughter with the entire naval wardroom!",
      labelFa: "کاسه‌های سوپ را با خنده‌ای از صمیم قلب در سالن غذاخوری ناو به هم بزنید!",
      descriptionFa: "پایانی خوش، سرشار از شادی و بازگشت به آغوش گرم زندگی.",
    },
    choiceB: {
      labelEn: "Step out on the observation bridge to watch dawn break over the northern seas!",
      labelFa: "روی پل دیده‌بانی ناو بیا و طلوع زرین آفتاب را بر پهنه دریا به نظاره بنشین!",
      descriptionFa: "پایان تاریکی و طلوع روزی نو در میان امواج آرام قطب.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BBBA",
    passageEn:
      "The massive twin-propeller Arctic rescue hovercraft arrived with a throaty roar, gliding smoothly onto the ice floe like an orange titan. Paramedics wrapped the survivors in thermal sleeping bags, transferring everyone aboard into heated climate-controlled cabins. Standing on the ice floe as the hovercraft’s engines idled, Nathan tossed his emergency flare into the snow, its red light extinguished by the clean, triumphant polar dawn.",
    keywords: [
      { word: "throaty", meaningFa: "بم، غرش سنگین و خفه موتورهای غول‌پیکر", phonetic: "/ˈθrəʊti/" },
      { word: "titan", meaningFa: "غول، تایتان پرقدرت و باشکوه در اساطیر", phonetic: "/ˈtaɪtn/" },
      { word: "idled", meaningFa: "درجا کار کرد (موتور خودرو یا هاورکرافت در حالت توقف)", phonetic: "/ˈaɪdld/" },
      { word: "extinguished", meaningFa: "خاموش شد، از سوختن بازایستاد", phonetic: "/ɪkˈstɪŋɡwɪʃt/" },
    ],
    question: {
      promptEn: "What symbolic action did Nathan take as the survivors were safely loaded into the hovercraft?",
      promptFa: "نیتن بعد از سوار شدن همه سرنشینان در هاورکرافت چه حرکت نمادینی انجام داد؟",
      options: [
        "He tossed his emergency flare into the snow, its light extinguished by the triumphant dawn",
        "He fired three parachute flares into the clouds as a distress signal",
        "He planted the Norwegian flag into the center of the ice floe",
      ],
      correctIndex: 0,
      hintSnippet: "Nathan tossed his emergency flare into the snow, its red light extinguished by the clean, triumphant polar dawn",
      clueFa: "مشعل قرمز اضطراری را در برف انداخت؛ خاموش‌شده توسط نور پیروزمندانه سپیده‌دم قطب!",
    },
    choiceA: {
      labelEn: "Board the warm hovercraft as it glides swiftly across the ice toward Longyearbyen!",
      labelFa: "سوار هاورکرافت گرم شو در حالی که به نرمی روی یخ‌ها به سوی شهر لانگیربین می‌شتابد!",
      descriptionFa: "پایانی شاداب و پیروزمندانه در دل یکی از زیباترین مناظر قطب شمال.",
    },
    choiceB: {
      labelEn: "Salute the endless white horizon in silent reverence for human resilience!",
      labelFa: "به افق بیکران سپید به نشانه احترام به استقامت روح انسان درود بفرست!",
      descriptionFa: "لحظه‌ای عرفانی و سرشار از شکوه معنوی در آغوش طبیعت.",
    },
  },
  {
    stepNumber: 5,
    pathCode: "BBBB",
    passageEn:
      "Elena arrived with the hovercraft crew. Beneath the emerald curtains of the dancing aurora borealis, the expedition camera clicked, capturing the five survivors and rescuers arm in arm upon the arctic ice floe. Wearing frost-rimed down hoods and wide, exhausted smiles, their image flashed around the globe within minutes—a universal testament that courage, love, and medical mastery will forever outshine the darkest shadows of the freezing sky.",
    keywords: [
      { word: "testament", meaningFa: "گواه، سند زنده و مانیفست ماندگار حقیقت", phonetic: "/ˈtestəmənt/" },
      { word: "frost-rimed", meaningFa: "پوشیده از بلورهای یخ و قندیل‌های ریز سرما", phonetic: "/ˈfrɒst raɪmd/" },
      { word: "curtains", meaningFa: "پرده‌های شفق قطبی مواج در آسمان", phonetic: "/ˈkɜːtnz/" },
      { word: "mastery", meaningFa: "تسلط" },
    ],
    question: {
      promptEn: "What universal truth did the iconic team photograph symbolize for people worldwide?",
      promptFa: "عکس تاریخی یادگاری روی یخ‌ها چه حقیقت جهان‌شمولی را برای مردم زمین اثبات کرد؟",
      options: [
        "That courage, love, and medical mastery will forever outshine the darkest shadows of the sky",
        "That space tourism should be restricted to warm tropical islands",
        "That parachute fabrics must be replaced after every high-altitude mission",
      ],
      correctIndex: 0,
      hintSnippet: "a universal testament that courage, love, and medical mastery will forever outshine the darkest shadows of the freezing sky",
      clueFa: "سندی زنده بر اینکه شجاعت، عشق و مهارت پزشکی تا ابد بر تاریک‌ترین سایه‌های آسمان پیروز خواهند شد!",
    },
    choiceA: {
      labelEn: "Embrace Nathan, Elena, and the crew in an unbreakable circle of lifelong friendship!",
      labelFa: "نیتن، النا و تمام سرنشینان را در حلقه برادری و خواهری ناگسستنی در آغوش بگیرید!",
      descriptionFa: "پایانی حماسی، اشک‌انگیز و جاودانه بر فراز یخ‌های قطب شمال.",
    },
    choiceB: {
      labelEn: "Gaze into the starlight with peaceful awe, knowing life triumphed over the abyss!",
      labelFa: "با آرامشی عمیق به ستارگان بنگرید؛ با این یقین که زندگی بر قعر تاریکی پیروز گشت!",
      descriptionFa: "پایان رویایی ماجرای پرواز ایکاروس؛ پیروزی شکوه انسان بر سرمای فضا.",
    },
  },
];

const endings: EndingDraft[] = [
  { pathCode: "AAAAA", titleEn: "The St. Olav's Cross with Swords", titleFa: "صلیب سنت اولاف با شمشیرها", badgeCategory: "legendary", badgeIcon: "⚔️", badgeNameFa: "پایان بالاترین مدال شجاعت", climaxEn: "Wearing their royal crosses, Mercer and Rostova salute the guard, then embrace their crew on the tarmac.", climaxFa: "مرسر و روستووا با نشان‌های سلطنتی بر سینه، به گارد احترام می‌گذارند و اعضای گروهشان را در آغوش می‌گیرند.", xpReward: 300 },
  { pathCode: "AAAAB", titleEn: "The Royal Goblet of Aquavit", titleFa: "جام زرین سلامتی در کاخ اسلو", badgeCategory: "heroic", badgeIcon: "🥂", badgeNameFa: "پایان جشن پیروزی شاهانه", climaxEn: "Clinking crystal goblets with Thorne and both scientists, the rescuers celebrate turning an impossible disaster into national legend.", climaxFa: "با نوشیدن جام زرین در کنار تورن و هر دو دانشمند، ناجیان تبدیل فاجعه‌ای ناممکن به افسانه‌ای ملی را جشن گرفتند.", xpReward: 290 },
  { pathCode: "AAABA", titleEn: "The International Aerospace Manual", titleFa: "شیوه‌نامه بین‌المللی نجات فضایی", badgeCategory: "scholar", badgeIcon: "📘", badgeNameFa: "پایان استاندارد جهانی", climaxEn: "The tandem supersonic recovery technique is codified as standard safety protocol across all global space agencies.", climaxFa: "تکنیک نجات مافوق‌صوت پرواز دوبله به استاندارد ایمنی رسمی تمام آژانس‌های فضایی جهان بدل شد.", xpReward: 295 },
  { pathCode: "AAABB", titleEn: "The Runway Bear-Hug", titleFa: "آغوش پرشور روی باند فرودگاه", badgeCategory: "funny", badgeIcon: "🫂", badgeNameFa: "پایان صمیمی و پرخنده", climaxEn: "Flight engineers lift Nathan and Elena on their shoulders, celebrating an impossible engineering triumph with tears and laughter.", climaxFa: "مهندسان پرواز نیتن و النا را روی دوش گرفتند و با اشک و خنده این پیروزی خارق‌العاده مهندسی را جشن گرفتند.", xpReward: 280 },
  { pathCode: "AABAA", titleEn: "The F-35 Wing-Tip Salute", titleFa: "ادای احترام بال‌به‌بال جنگنده‌ها", badgeCategory: "heroic", badgeIcon: "✈️", badgeNameFa: "پایان افتخار هوانوردی", climaxEn: "Nathan climbs down to greet Thorne as press cameras flash and the two fighters dip their wings.", climaxFa: "نیتن زیر نور فلاش دوربین‌ها برای استقبال از تورن پایین آمد و دو جنگنده به نشانهٔ احترام بال‌هایشان را تکان دادند.", xpReward: 295 },
  { pathCode: "AABAB", titleEn: "The Coffee of Comradeship", titleFa: "قهوه داغ در اتاق استراحت خلبانان", badgeCategory: "scholar", badgeIcon: "☕", badgeNameFa: "پایان رفاقت پایدار", climaxEn: "Sipping black coffee in the debrief room, pilot Marcus Thorne whispers: 'I owe you my life, my friends.'", climaxFa: "با نوشیدن قهوه در اتاق استراحت خلبانان، مارکوس تورن زمزمه کرد: 'دوستان من، زندگی‌ام را تا ابد مدیون شمایم.'", xpReward: 285 },
  { pathCode: "AABBA", titleEn: "The Clean Bill of Health", titleFa: "برگه سلامت کامل در ترومسو", badgeCategory: "scholar", badgeIcon: "📋", badgeNameFa: "پایان پیروزی پزشکی", climaxEn: "Elena smiles as she signs the discharge papers. Hospital scans confirm zero permanent deficits across the crew, celebrating Elena's flawless high-altitude diagnostics.", climaxFa: "اسکن‌های بیمارستان سلامت کامل تمام سرنشینان را بدون کوچک‌ترین آسیبی تایید کردند و نبوغ النا را ستودند.", xpReward: 295 },
  { pathCode: "AABBB", titleEn: "The Embrace of the Lin Family", titleFa: "اشک شوق خانواده لین در بیمارستان", badgeCategory: "heroic", badgeIcon: "❤️", badgeNameFa: "پایان مهر و عاطفه انسانی", climaxEn: "Dr. Sarah Lin's family embraces Nathan and Elena in tears, thanking the rescuers who brought their daughter back from the sky.", climaxFa: "خانواده دکتر سارا لین با اشک شوق دستان ناجیان را فشردند و سپاس گفتند که دخترشان را از آسمان بازگرداندند.", xpReward: 290 },
  { pathCode: "ABAAA", titleEn: "The Tromsø Telemedicine Academy", titleFa: "آکادمی پزشکی از راه دور ترومسو", badgeCategory: "scholar", badgeIcon: "🏛️", badgeNameFa: "پایان آموزشی پیشگام", climaxEn: "The world's first extreme-environment telemedicine center opens in Norway, training surgeons for deep-space missions.", climaxFa: "نخستین مرکز جهانی پزشکی از راه دور در نروژ افتتاح شد تا جراحان پرواز را برای ماموریت‌های اعماق فضا آموزش دهد.", xpReward: 290 },
  { pathCode: "ABAAB", titleEn: "The Geneva Address", titleFa: "سخنرانی ژنو", badgeCategory: "explorer", badgeIcon: "🌟", badgeNameFa: "سخنرانی ژنو", climaxEn: "At the World Health Assembly, Elena reconstructs the rescue minute by minute. Delegates linger after her keynote to examine the transcript of the crew’s exchanges.", climaxFa: "النا در مجمع جهانی بهداشت عملیات نجات را دقیقه‌به‌دقیقه بازگو می‌کند. نمایندگان پس از سخنرانی می‌مانند تا متن مکالمات خدمه را بررسی کنند.", xpReward: 290 },
  { pathCode: "ABABA", titleEn: "The Hippocrates Astronautical Gold", titleFa: "مدال طلای بقراط فضانوردی در ژنو", badgeCategory: "legendary", badgeIcon: "🥇", badgeNameFa: "پایان بالاترین نشان پزشکی", climaxEn: "Two thousand international surgeons rise in a five-minute ovation as Elena accepts the highest award in aerospace medicine.", climaxFa: "دو هزار جراح برجسته جهان ایستاده النا را تشویق کردند؛ اعطای بالاترین نشان پزشکی فضانوردی به بانوی نجات.", xpReward: 300 },
  { pathCode: "ABABB", titleEn: "The Lake Geneva Twilight Terrace", titleFa: "آرامش شامگاهی در دریاچه ژنو", badgeCategory: "scholar", badgeIcon: "🌅", badgeNameFa: "پایان متین و باشکوه", climaxEn: "Clinking glasses as swans glide on Lake Geneva, Nathan and Elena celebrate a world made safer by their courage.", climaxFa: "با نوشیدن جام نوشیدنی در کنار قوهای دریاچه ژنو، نیتن و النا دنیایی امن‌تر را که با شجاعتشان خلق شد جشن گرفتند.", xpReward: 285 },
  { pathCode: "ABBAA", titleEn: "The Front-Page Heroic Portrait", titleFa: "تصویر قهرمانان در صفحه اول دنیا", badgeCategory: "heroic", badgeIcon: "📸", badgeNameFa: "پایان شهرت و افتخار جهانی", climaxEn: "The photograph of the united crew in Tromsø leads every major newspaper on Earth, inspiring millions with human valor.", climaxFa: "عکس همرزمان در ترومسو تیتر یک تمام روزنامه‌های معتبر جهان شد و شجاعت انسان را به دل میلیون‌ها نفر تاباند.", xpReward: 290 },
  { pathCode: "ABBAB", titleEn: "The Cinnamon Scent of Survival", titleFa: "عطر دارچین و گرمای آشیانه", badgeCategory: "funny", badgeIcon: "🥐", badgeNameFa: "پایان شیرین و صمیمی", climaxEn: "Biting into warm cinnamon buns beside the snowbound runway, the astronauts laugh and cherish the gift of a simple tomorrow.", climaxFa: "با گاز زدن به شیرینی داغ دارچینی در کنار باند برفی، فضانوردان خندیدند و نعمت یک فردا را در آغوش کشیدند.", xpReward: 280 },
  { pathCode: "ABBBA", titleEn: "The Ceiling of Human Courage", titleFa: "سقفی برای شجاعت انسان نیست", badgeCategory: "legendary", badgeIcon: "🕊️", badgeNameFa: "پایان الهام‌بخش ابدی", climaxEn: "'Human courage has no ceiling.' Dr. Lin's words are carved above the doors of the international rescue flight academy.", climaxFa: "'شجاعت انسان هیچ سقفی ندارد.' این کلام دکتر لین بر سردر آکادمی بین‌المللی پروازهای امدادی جاودانه شد.", xpReward: 295 },
  { pathCode: "ABBBB", titleEn: "The Arctic Midnight Walk", titleFa: "قدم زدن در شب قطبی", badgeCategory: "scholar", badgeIcon: "🌌", badgeNameFa: "پایان آرامش درونی", climaxEn: "Walking beneath the polar stars in Tromsø, two quiet guardians smile into the dark, ready for whatever tomorrow brings.", climaxFa: "با قدم زدن زیر ستارگان قطبی، دو نگهبان آرام به تاریکی لبخند زدند؛ آماده برای هر آنچه فردا به همراه آورد.", xpReward: 285 },
  { pathCode: "BAAAA", titleEn: "The FIA Gold Trophy of Valor", titleFa: "تندیس طلای فدراسیون هوانوردی", badgeCategory: "heroic", badgeIcon: "🏆", badgeNameFa: "پایان افتخار ورزش‌های هوایی", climaxEn: "The International Aeronautical Federation awards Nathan and Elena its supreme trophy for peerless aviator skill.", climaxFa: "فدراسیون بین‌المللی هوانوردی بالاترین تندیس خود را برای مهارتی بی‌همتا در آسمان به نیتن و النا اهدا کرد.", xpReward: 290 },
  { pathCode: "BAAAB", titleEn: "The Mechanics’ Toast", titleFa: "به افتخار مکانیک‌ها", badgeCategory: "explorer", badgeIcon: "🌟", badgeNameFa: "به افتخار مکانیک‌ها", climaxEn: "Nathan raises his glass of sparkling cider to the mechanics. On the hangar wall, a photograph records the entire night shift beside the aircraft they brought home.", climaxFa: "نیتن لیوان نوشیدنی سیبش را به افتخار مکانیک‌ها بالا می‌برد. روی دیوار آشیانه عکسی همهٔ کارکنان شیفت شب را کنار هواپیمای بازگشته به خانه نشان می‌دهد.", xpReward: 290 },
  { pathCode: "BAABA", titleEn: "The Textbook of Arctic Mastery", titleFa: "کتاب درس فرماندهی ناتو", badgeCategory: "scholar", badgeIcon: "📚", badgeNameFa: "پایان دکترین نظامی نوین", climaxEn: "NATO air commands adopt the supersonic tandem recovery doctrine, teaching generations of pilots how to save lives.", climaxFa: "فرماندهی هوایی ناتو دکترین نوین نجات مافوق‌صوت را تصویب کرد تا به نسل‌های آینده نجات جان‌ها را بیاموزد.", xpReward: 295 },
  { pathCode: "BAABB", titleEn: "The Guestbook of the Sky Titans", titleFa: "دفترچه یادبود غول‌های آسمان", badgeCategory: "scholar", badgeIcon: "✒️", badgeNameFa: "پایان متانت و شکرگزاری", climaxEn: "Nathan signs the headquarters guestbook with words of humble grace, dedicating the victory to team discipline.", climaxFa: "نیتن دفترچه یادبود مقر فرماندهی را با تواضع امضا کرد و این پیروزی بزرگ را به انضباط کل تیم تقدیم نمود.", xpReward: 285 },
  { pathCode: "BABAA", titleEn: "The Blueberry Tea of Comrades", titleFa: "چای تمشک و پیمان برادری", badgeCategory: "funny", badgeIcon: "🫐", badgeNameFa: "پایان پرمهر و صمیمی", climaxEn: "Four lifelong friends clink ceramic mugs beside the fire, knowing that shared danger forged an unbreakable bond.", climaxFa: "چهار دوست باوفا لیوان‌های چای تمشک را کنار آتش به هم زدند؛ با این باور که خطر مشترک برادری ناگسستنی آفرید.", xpReward: 280 },
  { pathCode: "BABAB", titleEn: "The Tromsø Winter Reunion Pact", titleFa: "پیمان دیدار زمستانه در ترومسو", badgeCategory: "heroic", badgeIcon: "🤝", badgeNameFa: "پایان دوستی مادام‌العمر", climaxEn: "The crew vows to reunite in northern Norway every winter to celebrate the day human skill defied the gravity of death.", climaxFa: "همرزمان عهد بستند هر زمستان در شمال نروژ گرد هم آیند و روزی را که مهارت بر چنگال مرگ چیره شد جشن بگیرند.", xpReward: 290 },
  { pathCode: "BABBA", titleEn: "The Rooftop Aurora of Tromsø", titleFa: "شفق قطبی بر بام بیمارستان", badgeCategory: "legendary", badgeIcon: "✨", badgeNameFa: "پایان زیبایی مسحورکننده", climaxEn: "Emerald curtains of northern lights illuminate the hospital helipad as two quiet saviors smile at the victory of life.", climaxFa: "پرده‌های زمردین شفق قطبی پد بیمارستان را غرق نور کردند در حالی که دو ناجی به پیروزی حیات لبخند می‌زدند.", xpReward: 295 },
  { pathCode: "BABBB", titleEn: "The Waffles of the Polar Dawn", titleFa: "وافل داغ و تمشک در سپیده‌دم", badgeCategory: "funny", badgeIcon: "🧇", badgeNameFa: "پایان ساده و دلنشین", climaxEn: "Laughing over plates of warm Norwegian waffles, Nathan and Elena taste the sweetness of another day won from the cold.", climaxFa: "با خنده دور بشقاب‌های وافل داغ نروژی، نیتن و النا طعم شیرین روزی دیگر را که از دل سرما ربوده بودند چشیدند.", xpReward: 280 },
  { pathCode: "BBAAA", titleEn: "The Naval Pennant of HNoMS Sverdrup", titleFa: "پرچم افتخار ناوچه اسوردروپ", badgeCategory: "heroic", badgeIcon: "🚩", badgeNameFa: "پایان تجلیل دریایی", climaxEn: "Two hundred sailors cheer as the naval pennant is dipped in honor of the pilots who mastered the stratospheric gale.", climaxFa: "دویست ملوان هلهله کردند وقتی پرچم ناو به افتخار خلبانانی که طوفان استراتوسفر را رام کردند فرود آمد.", xpReward: 295 },
  { pathCode: "BBAAB", titleEn: "Cocoa in the Officers’ Mess", titleFa: "کاکائو در غذاخوری افسران", badgeCategory: "explorer", badgeIcon: "🌟", badgeNameFa: "کاکائو در غذاخوری افسران", climaxEn: "The rescued crew settle around the table with mugs of hot cocoa. As the frigate turns towards port, even the youngest sailor has heard the story twice.", climaxFa: "خدمهٔ نجات‌یافته با لیوان‌های کاکائوی داغ دور میز می‌نشینند. تا ناو به سوی بندر بچرخد، حتی جوان‌ترین ملوان هم ماجرا را دو بار شنیده است.", xpReward: 290 },
  { pathCode: "BBABA", titleEn: "The Chowder of Brotherhood", titleFa: "سوپ داغ ماهی در سالن افسران", badgeCategory: "funny", badgeIcon: "🍲", badgeNameFa: "پایان صمیمی و پرخنده", climaxEn: "Porcelain bowls of chowder clink in the ship's wardroom as Marcus Thorne promises dinner in Oslo, laughing away the cold.", climaxFa: "کاسه‌های سوپ داغ در سالن ناو به هم خوردند وقتی مارکوس با خنده سرمای وحشتناک را با مهربانی شست و برد.", xpReward: 280 },
  { pathCode: "BBABB", titleEn: "Dawn on the Frigate", titleFa: "سپیده‌دم روی عرشهٔ ناو", badgeCategory: "legendary", badgeIcon: "🌅", badgeNameFa: "پایان پرصلابت و آرام", climaxEn: "From the frigate's bridge, Nathan and Elena watch the first sunlight spread over the northern sea.", climaxFa: "نیتن و النا از پل فرماندهی ناو، تابش نخستین پرتوهای آفتاب را بر دریای شمال تماشا می‌کنند.", xpReward: 300 },
  { pathCode: "BBBAA", titleEn: "The Longyearbyen Glacial Glide", titleFa: "سفر بر بالشتک هوا به لانگیربین", badgeCategory: "explorer", badgeIcon: "🚢", badgeNameFa: "پایان هیجان‌انگیز برفی", climaxEn: "The heavy hovercraft glides across pristine ice floes carrying the rescued scientists into the safe arms of the northern town.", climaxFa: "هاورکرافت غول‌پیکر روی یخ‌های بکر به پیش تاخت و دانشمندان نجات‌یافته را به آغوش امن شهر شمالی رساند.", xpReward: 285 },
  { pathCode: "BBBAB", titleEn: "A Salute to the Horizon", titleFa: "سلام به افق", badgeCategory: "explorer", badgeIcon: "🌟", badgeNameFa: "سلام به افق", climaxEn: "Nathan salutes the white horizon. The wind has already erased the tracks of the rescue party, but every member of the expedition is accounted for.", climaxFa: "نیتن رو به افق سفید سلام نظامی می‌دهد. باد رد گروه نجات را پاک کرده اما همهٔ اعضای گروه سالم بازگشته‌اند.", xpReward: 290 },
  { pathCode: "BBBBA", titleEn: "The Circle of the Arctic Guardians", titleFa: "حلقه همبستگی نگهبانان قطب", badgeCategory: "heroic", badgeIcon: "❄️", badgeNameFa: "پایان برادری جاودانه", climaxEn: "The five friends embrace under the dancing aurora, an unbreakable human circle that looked into the abyss and walked away together.", climaxFa: "پنج همراه زیر رقص شفق همدیگر را در آغوش کشیدند؛ حلقه‌ای ناگسستنی از انسان‌هایی که به قعر مغاک نگریستند و با هم بازگشتند.", xpReward: 300 },
  { pathCode: "BBBBB", titleEn: "The Starlight over the Polar Sea", titleFa: "ستارگان درخشان بر پهنه دریای قطب", badgeCategory: "legendary", badgeIcon: "⭐", badgeNameFa: "پایان ابدی و آسمانی", climaxEn: "Under boundless polar constellations, Nathan and Elena watch the dawn, knowing that courage will forever light the skies.", climaxFa: "زیر صور فلکی بیکران قطب، نیتن و النا به طلوع نگریستند؛ با این ایمان که شجاعت تا ابد آسمان‌های بشر را روشن نگه خواهد داشت.", xpReward: 300 },
];

export const story5StratosphericRescue: AdventureStory = buildAdventureStory({
  id: "c2-stratospheric-capsule-rescue",
  storyIndex: 5,
  cefr: "C2",
  titleEn: "Project Boreas: Sub-Zero Stratospheric Extraction",
  titleFa: "عملیات نجات فضاپیمای سرگردان در استراتوسفر",
  genre: "rescue",
  genreLabelFa: "❄️ هیجان و نجات‌بخشی",
  genreIcon: "❄️",
  synopsisEn:
    "When an experimental hypersonic scramjet suffers turbine blade disintegration at Mach 4.2 thirty-two thousand meters above the Arctic circle, Pararescue Commander Nathan Mercer and Aeromedical Director Dr. Elena Rostova conduct an unprecedented supersonic tethered extraction across 32 heroic endings.",
  synopsisFa:
    "وقتی یک فضاپیمای آزمایشی هایپرسونیک در ارتفاع ۳۲ هزار متری بر فراز قطب شمال دچار متلاشی شدن توربین موتور در سرعت ۴.۲ ماخ و چرخش سقوط آزاد می‌شود، فرمانده نیتن مرسر (متخصص چتربازی استراتوسفر) و دکتر النا روستووا (پزشک ارشد هوافضا) باید با یک شاتل مافوق‌صوت امدادی و کابل‌های مغناطیسی عملیات نجاتی نفس‌گیر را در دمای منفی ۶۰ درجه به اجرا درآورند! ۳۲ پایان پر از هیجان واقعی، تصمیمات میلی‌ثانیه‌ای و نجات قهرمانانه در انتظار شماست!",
  coverImage: "/images/skills/reading/c2-stratospheric-rescue.webp",
  nodes,
  endings,
});
