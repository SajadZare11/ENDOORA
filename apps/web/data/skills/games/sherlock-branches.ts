import { speakingPractice, type DetectiveSpeakingTask } from "./sherlock-detective-curriculum.ts";
import type { CefrLevel } from "./types";

type Line = [english: string, persian: string];
type Exchange = [statement: Line, paraphrase: Line, alternative: Line, reply: Line];

// One exchange supplies the instruction, answer, hints, fallback, and both oral recall tasks.
// Keys are the episode being played and the choice whose consequences are being discussed.
const exchanges: Partial<Record<CefrLevel, Record<string, Exchange>>> = {
  A1: {
    "10:trap": [
      ["The room is empty. Where is Lily?", "اتاق خالی است. لیلی کجاست؟"],
      ["Lily is not here.", "لیلی اینجا نیست."],
      ["I can only see a ribbon.", "فقط یک روبان می‌بینم."],
      ["You are too late, Holmes.", "دیر رسیدی هلمز."],
    ],
  },
  A2: {
    "9:choice-4b": [
      ["Watson, cut the white wire now!", "واتسون، همین حالا سیم سفید را ببر!"],
      ["Cut the white wire, John!", "جان، سیم سفید را ببر!"],
      ["Choose the white wire, Watson!", "واتسون، سیم سفید را انتخاب کن!"],
      ["The white wire is cut. Look at the smoke!", "سیم سفید قطع شد. دود را ببین!"],
    ],
  },
  B1: {
    "2:choice-1b": [
      ["I need to check your medical bag in private.", "باید کیف پزشکی‌ات را در خلوت بررسی کنم."],
      ["Let me examine your bag alone.", "بگذار کیفت را به‌تنهایی بررسی کنم."],
      ["We must discuss your signature in private.", "باید در خلوت دربارهٔ امضایت صحبت کنیم."],
      ["Take my bag, but we are losing time!", "کیفم را بگیر، اما داریم وقت از دست می‌دهیم!"],
    ],
    "3:choice-1b": [
      ["While we were arguing, the suspect ran away.", "وقتی بحث می‌کردیم، مظنون فرار کرد."],
      ["We lost ten minutes arguing about the bag.", "ده دقیقه صرف بحث دربارهٔ کیف کردیم."],
      ["He escaped because I doubted you.", "او فرار کرد چون به تو شک کردم."],
      ["Then we must search the dining car.", "پس باید واگن غذاخوری را بگردیم."],
    ],
    "5:choice-2b": [
      ["I will chase the thief before he escapes!", "پیش از فرار دزد، او را تعقیب می‌کنم!"],
      ["I must get the blue folder back.", "باید پوشهٔ آبی را پس بگیرم."],
      ["I am going after the thief alone.", "تنها دنبال دزد می‌روم."],
      ["Holmes! I cannot pull this brake alone!", "هلمز! به‌تنهایی نمی‌توانم ترمز را بکشم!"],
    ],
    "7:choice-3a": [
      ["If we give him the medicine now, he will survive.", "اگر الان دارو را بدهیم، زنده می‌ماند."],
      ["Give him the antidote before it is too late.", "تا دیر نشده پادزهر را به او بده."],
      ["The medicine will save the diplomat.", "دارو جان دیپلمات را نجات می‌دهد."],
      ["He is awake! He gave us the roof code. I can stop the switch now!", "به هوش آمد و رمز دریچهٔ سقف را داد! حالا می‌توانم سوزنبان را متوقف کنم!"],
    ],
    "9:choice-4b": [
      ["Disconnect the carriages before we reach the bridge!", "پیش از رسیدن به پل واگن‌ها را جدا کن!"],
      ["We must leave the engine behind.", "باید لوکوموتیو را رها کنیم."],
      ["Separate the coaches to save the passengers.", "برای نجات مسافران واگن‌ها را جدا کن."],
      ["The coaches are free! Jump, Holmes! The folder is still on the engine!", "واگن‌ها جدا شدند! بپر هلمز! پوشه هنوز داخل لوکوموتیو است!"],
    ],
  },
  B2: {
    "2:choice-1b": [
      ["As soon as we opened fire, the alarm sounded.", "به محض شلیک ما آژیر به صدا درآمد."],
      ["Our shots alerted the entire prison.", "شلیک ما تمام زندان را خبردار کرد."],
      ["The guards rallied when they heard the gunfire.", "نگهبانان با شنیدن تیراندازی جمع شدند."],
      ["The rebels are blocking the corridor!", "شورشیان راهرو را می‌بندند!"],
    ],
    "3:choice-1b": [
      ["Had we worn uniforms, we could have avoided the ambush.", "اگر لباس فرم پوشیده بودیم، می‌توانستیم از کمین دور بمانیم."],
      ["The blast delayed our search for evidence.", "انفجار جست‌وجوی مدارک را به تأخیر انداخت."],
      ["The rebels heard us coming and set a trap.", "شورشیان صدای آمدنمان را شنیدند و تله گذاشتند."],
      ["Vance left a formula scratched into the wall.", "ونس فرمولی روی دیوار حک کرده است."],
    ],
    "5:choice-2b": [
      ["Unless we follow Sterling now, he will disappear into the mine.", "اگر همین حالا استرلینگ را دنبال نکنیم، در معدن ناپدید می‌شود."],
      ["We must pursue Sterling through the tunnels.", "باید استرلینگ را در تونل‌ها تعقیب کنیم."],
      ["Follow the fugitive before he escapes with Vance.", "فراری را پیش از فرار با ونس دنبال کن."],
      ["But the valve is still closed! Steam is pouring in!", "اما شیر هنوز بسته است! بخار وارد می‌شود!"],
    ],
    "6:choice-2b": [
      ["Having ignored the valve, we can barely see through the steam.", "چون شیر را رها کردیم، در بخار به‌سختی می‌بینیم."],
      ["The scalding steam is slowing our pursuit.", "بخار داغ تعقیب ما را کند کرده است."],
      ["We have no map to guide us through the tunnels.", "برای عبور از تونل‌ها نقشه نداریم."],
      ["I can hear a fuse burning ahead!", "صدای سوختن فتیله را از جلو می‌شنوم!"],
    ],
    "7:choice-3b": [
      ["We must reach the watchtower to signal the cavalry.", "برای خبر کردن سواره‌نظام باید به برج برسیم."],
      ["Light the searchlight before the carriage escapes.", "پیش از فرار کالسکه نورافکن را روشن کن."],
      ["Run up the stairs and alert the cavalry.", "از پله‌ها بالا برو و سواره‌نظام را خبر کن."],
      ["The mine has collapsed behind us! Keep climbing!", "معدن پشت سرمان فرو ریخت! بالا برو!"],
    ],
    "9:choice-4b": [
      ["Aim directly at Sterling despite the risk to the canisters.", "با وجود خطر برای کپسول‌ها مستقیماً استرلینگ را هدف بگیر."],
      ["Take the shot at Sterling now.", "همین حالا به استرلینگ شلیک کن."],
      ["Target Sterling before the carriage moves.", "پیش از حرکت کالسکه استرلینگ را هدف بگیر."],
      ["The bullet hit a canister! Vance is hurt!", "گلوله به کپسول خورد! ونس زخمی شده!"],
    ],
  },
  C1: {
    "5:choice-2b": [
      ["I shall vault the railing to intercept the courier.", "برای گرفتن پیک از نرده می‌پرم."],
      ["We must pursue the courier before he slips away.", "پیش از فرار پیک باید تعقیبش کنیم."],
      ["My priority is to apprehend the fleeing courier.", "اولویت من دستگیری پیک فراری است."],
      ["The chandelier has fallen and the courier is limping away!", "لوستر سقوط کرد و پیک لنگ‌لنگان می‌گریزد!"],
    ],
    "7:choice-3b": [
      ["We must release Howard before the steam overwhelms him.", "باید هاوارد را پیش از رسیدن بخار آزاد کنیم."],
      ["Break the shackles and pull Howard clear.", "زنجیرها را بشکن و هاوارد را کنار بکش."],
      ["Under no circumstances should we abandon the captain.", "تحت هیچ شرایطی نباید کاپیتان را رها کنیم."],
      ["Howard is safe, but the capsule has reached the tower!", "هاوارد در امان است اما کپسول به برج رسید!"],
    ],
    "9:choice-4b": [
      ["I shall jam the ratchet with my cane to halt the hammer.", "برای توقف چکش، چرخ‌دنده را با عصایم مهار می‌کنم."],
      ["Wedging the cane between the gears should stop the clock.", "گذاشتن عصا بین چرخ‌دنده‌ها باید ساعت را متوقف کند."],
      ["I intend to block the mechanism with my steel cane.", "قصد دارم با عصای فولادی‌ام مکانیزم را متوقف کنم."],
      ["The gears have shattered! The guards have seized the courier.", "چرخ‌دنده‌ها شکستند! نگهبانان پیک را گرفتند."],
    ],
  },
  C2: {
    "2:choice-1b": [
      ["By scaling the icy chimney, we can outflank Moran.", "با صعود از شکاف یخی می‌توانیم موران را دور بزنیم."],
      ["We shall approach his position from the ridge above.", "از خط‌الرأس بالای سرش به موضع او نزدیک می‌شویم."],
      ["The arduous climb will afford us the element of surprise.", "صعود دشوار به ما امکان غافلگیری می‌دهد."],
      ["His rifle is within reach, but the ice is giving way!", "تفنگش در دسترس است اما یخ دارد می‌ریزد!"],
    ],
    "5:choice-2b": [
      ["Our only recourse is to leap across the chasm together.", "تنها چاره‌مان این است که با هم از شکاف بپریم."],
      ["We must risk the leap before the cables snap.", "باید پیش از گسستن کابل‌ها خطر پرش را بپذیریم."],
      ["Aim for the granite ledge beyond the gap.", "روی لبهٔ گرانیتی آن سوی شکاف فرود بیا."],
      ["We made it, but the bridge has disintegrated!", "رسیدیم، اما پل فرو ریخت!"],
    ],
    "7:choice-3b": [
      ["Intercepting Moriarty must take precedence over preserving the dossier.", "جلوگیری از فرار موریارتی باید بر حفظ پرونده مقدم باشد."],
      ["I shall cut off his escape at the cavern entrance.", "در ورودی غار راه فرارش را می‌بندم."],
      ["We risk the documents to prevent his escape.", "برای جلوگیری از فرارش اسناد را به خطر می‌اندازیم."],
      ["The acid has burnt through several pages!", "اسید چند صفحه را سوزاند!"],
    ],
    "9:choice-4b": [
      ["I shall pin your shoulders against the rock and restrain you.", "شانه‌هایت را به صخره می‌فشارم و مهارت می‌کنم."],
      ["I can immobilise you against the granite wall.", "می‌توانم کنار دیوارهٔ گرانیتی زمین‌گیرت کنم."],
      ["You will face justice in handcuffs, Professor.", "با دستبند به دادگاه خواهی رفت، پروفسور."],
      ["You have chained me, Holmes, but at what cost?", "مرا به زنجیر کشیدی هلمز، اما به چه قیمتی؟"],
    ],
  },
};

// These prompts describe the dilemma. The reply should acknowledge the decision already made.
const replies: Partial<Record<CefrLevel, Record<string, Line>>> = {
  A2: {
    "choice-1a": ["Quick, save the papers in Room 404!", "زود باش، مدارک اتاق ۴۰۴ را نجات بده!"],
    "choice-1b": ["Stop that man before he gets away!", "پیش از فرار آن مرد را بگیر!"],
    "choice-2a": ["Thanks for the key. I will close the valve!", "ممنون بابت کلید. من شیر را می‌بندم!"],
    "choice-2b": ["Keep the key, Holmes. We will go together.", "کلید را نگه دار هلمز. با هم می‌رویم."],
    "choice-3a": ["I will help the judge. Stay with me.", "به قاضی کمک می‌کنم. کنارم بمان."],
    "choice-3b": ["The ambulance is coming. Let's go to the station!", "آمبولانس در راه است. به ایستگاه برویم!"],
  },
  C1: {
    "choice-1a": ["I will keep watch while you question Pemberton.", "تا از پمبرتون بازجویی کنی، مراقب اطراف هستم."],
    "choice-1b": ["Upstairs, then. We must silence that transmitter.", "پس به طبقهٔ بالا برویم تا فرستنده را از کار بیندازیم."],
  },
};

export function decisionReply(cefr: CefrLevel, id: string, tasks: DetectiveSpeakingTask[]) {
  const reply = replies[cefr]?.[id];
  if (!reply) return tasks;
  const [textEn, textFa] = reply;
  return tasks.map(task => task.npcResponse
    ? { ...task, npcResponse: { ...task.npcResponse, textEn, textFa } }
    : task);
}

export function branchTasks(cefr: CefrLevel, episode: number, choiceId: string) {
  const exchange = exchanges[cefr]?.[`${episode}:${choiceId}`];
  if (!exchange) return;
  const [[answer, translation], second, third, [textEn, textFa]] = exchange;
  const [speaker, avatar] = cefr === "A1" ? ["کارآگاه وایت", "🕵️"]
    : cefr === "C2" && episode === 9 ? ["موریارتی", "🎩"] : ["دکتر واتسون", "🩺"];
  const task: DetectiveSpeakingTask = {
    id: `sherlock-${cefr}-${episode}-${choiceId}`,
    titleFa: "گفت‌وگو در مسیر انتخابی",
    speakerPromptEn: "Say the following line in English.",
    speakerPromptFa: "جملهٔ زیر را به انگلیسی بگو.",
    speakerRoleFa: "راوی",
    speakerAvatar: "🎙️",
    taskInstructionFa: translation,
    idealVoiceResponseEn: answer,
    alternativeResponsesEn: [second, third].map(([phraseEn, translationFa]) => ({ phraseEn, translationFa })),
    whiteHintFa: answer,
    targetKeywords: [{ phrase: answer, synonyms: [second[0], third[0]], hintFa: translation, weight: 100 }],
    fallbackChoices: [answer, "We should wait here until tomorrow.", "There is nothing left to investigate."],
    aefReference: `${cefr} • Speaking`,
    npcResponse: { speakerNameFa: speaker, speakerRoleFa: speaker, speakerAvatar: avatar, textEn, textFa },
  };
  return speakingPractice([task]);
}
