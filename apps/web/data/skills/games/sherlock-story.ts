import { getSherlockStage, type DetectiveSpeakingTask, type DetectiveStage, type DetectiveStageEnding } from "./sherlock-detective-curriculum.ts";
import { branchTasks, decisionReply } from "./sherlock-branches.ts";
import type { CefrLevel } from "./types";

export type SherlockDecisions = Record<number, string>;

export const SHERLOCK_WIN_SCORE = 60;

export function reviewSherlockCase(cefr: CefrLevel, saved: unknown) {
  const decisions: SherlockDecisions = {};
  const mistakes: number[] = [];
  let missing: number | undefined;
  let score = 0;
  let maxScore = 0;
  const breakdown = [];
  for (let n = 1; n < 10; n++) {
    const point = getSherlockStage(n, cefr).decisionPoint;
    if (!point) continue;
    const weight = Math.max(...point.choices.map(option => option.pointsDelta));
    maxScore += weight;
    // Only accept a contiguous series of valid decisions from the right episodes.
    if (missing) continue;
    const id = saved && typeof saved === "object" && !Array.isArray(saved)
      ? (saved as SherlockDecisions)[n] : undefined;
    const choice = point.choices.find(option => option.id === id);
    if (!choice) {
      missing = n;
      continue;
    }
    decisions[n] = choice.id;
    score += choice.pointsDelta;
    breakdown.push({ episode: n, labelFa: choice.labelFa, points: choice.pointsDelta, weight });
    if (choice.pointsDelta < weight) mistakes.push(n);
  }
  return {
    decisions, missing, mistakes, score, maxScore, breakdown,
    won: missing === undefined && score >= SHERLOCK_WIN_SCORE,
  };
}

export function chooseSherlockPath(stage: DetectiveStage, saved: SherlockDecisions, id: string) {
  const { levelNumber: n, cefr } = stage;
  const { decisions, missing } = reviewSherlockCase(cefr, saved);
  if ((missing && missing < n) || !stage.decisionPoint?.choices.some(choice => choice.id === id)) {
    return decisions;
  }
  if (decisions[n] !== id) {
    decisions[n] = id;
    for (let later = n + 1; later <= 9; later++) delete decisions[later];
  }
  return decisions;
}

type Review = ReturnType<typeof reviewSherlockCase>;

const consequences: Record<CefrLevel, Record<number, string>> = {
  A1: {
    3: "بررسی مدرسهٔ بسته چهل دقیقه وقت گرفت.",
    5: "برگشتن به مدرسه فرصت رسیدن به انبار را از شما گرفت.",
    7: "عبور از دریچهٔ زغال از مسیر پله‌ها کندتر بود.",
    9: "در اسکله فقط یک قایق خالی پیدا کردید.",
  },
  A2: {
    2: "نقشه سوخت و کد ۷۷ برای قفل کردن شیر اضطراری از دست رفت.",
    5: "درگیری با نگهبان فرصت آماده کردن قفل اضطراری را گرفت.",
    7: "بدون راهنمایی قاضی، ترتیب مهار تله را نمی‌دانستید.",
    9: "موریارتی جای سیم‌ها را عوض کرده بود و سیم سفید تله بود.",
  },
  B1: {
    2: "بازجویی از واتسون ده دقیقه به سارق فرصت داد.",
    5: "واتسون ترمز را به‌تنهایی کشید و سارق در تکان شدید قطار از دستتان گریخت.",
    7: "بدون رمز دیپلمات، باز کردن دریچهٔ سقف طول کشید.",
    9: "لوکوموتیو با پوشه به دره رفت.",
  },
  B2: {
    2: "صدای تیراندازی به شورشیان فرصت داد راهرو را مسدود کنند.",
    5: "بخار داغ به زندانیان آسیب زد و تعقیب را کند کرد.",
    7: "با رها کردن فتیله، معدن فرو ریخت و راه نجات محبوسان بسته شد.",
    9: "گلوله به کپسول برخورد کرد و ونس زخمی شد.",
  },
  C1: {
    2: "پمبرتون با کلید و رمز بایگانی گریخت.",
    5: "با سقوط لوستر، پشتیبانی گارد را از دست دادید.",
    7: "هاوارد نجات یافت اما کپسول حاوی رمزها به برج رسید.",
    9: "گیر انداختن عصا در چرخ‌دنده به ناقوس آسیب زد.",
  },
  C2: {
    2: "صعود از شکاف یخی زمان لازم برای بازگشت امن را گرفت.",
    5: "پل فرو ریخت و راه بازگشت قطع شد.",
    7: "بخشی از پروندهٔ سرخ در اسید سوخت.",
    9: "موریارتی دستگیر شد اما در درگیری هر دو به‌شدت زخمی شدید.",
  },
};

// A high total can compensate for a setback. Carry the actual last action into
// both the opening of episode 10 and the debrief, including any irreversible damage.
function recoveredCase(cefr: CefrLevel, review: Review) {
  const missed = (episode: number) => review.mistakes.includes(episode);
  const last = missed(9);
  switch (cefr) {
    case "A1":
      return {
        fa: last
          ? "از اسکلهٔ خالی به در آهنی برمی‌گردید. چون پیش‌تر وقت تلف نکردید، هنوز صدای لیلی را از پشت در می‌شنوید. کلید را می‌چرخانید و او را نجات می‌دهید."
          : "با وجود تأخیر در مسیر، پیش از انتقال لیلی به در آهنی می‌رسید. کلید می‌چرخد و لیلی به سوی شما می‌دود.",
        en: last ? "You return from the empty boat in time to rescue Lily." : "You reach the iron door in time to rescue Lily.",
        reply: ["Lily is safe, Holmes!", "لیلی سالم است هلمز!"],
      };
    case "A2":
      if (last) return {
        fa: "با قطع سیم سفید دود از جعبه بیرون می‌زند. واتسون هشدار قاضی را به یاد می‌آورد و با کد ۷۷ روی نقشه، شیر اضطراری را پیش از پخش دود در سکو قفل می‌کند.",
        en: "The white wire releases smoke, but Watson remembers the judge’s warning and uses code 77 to seal the valve.",
        reply: ["The smoke has stopped! What is this white powder?", "دود قطع شد! این پودر سفید چیست؟"],
      };
      return {
        fa: missed(2)
          ? "سیم سیاه را قطع می‌کنید و تایمر می‌ایستد. نقشه سوخته است، اما واتسون از روی علامت روی جعبه شیر دستی را پیدا می‌کند و راه خروج دود را می‌بندد."
          : "با قطع سیم سیاه تایمر متوقف می‌شود. کد ۷۷ روی نقشه را وارد می‌کنید و شیر اضطراری را به‌موقع می‌بندید.",
        en: missed(2)
          ? "The black wire stops the timer. With the map gone, Watson finds and closes the manual valve."
          : "The black wire stops the timer. Code 77 seals the valve.",
        reply: ["The platform is safe. Look at this powder!", "سکو در امان است. این پودر را ببین!"],
      };
    case "B1":
      return {
        fa: last
          ? "واگن‌ها جدا می‌شوند. دیپلماتی که نجاتش دادید طنابی می‌اندازد و واتسون پیش از سقوط لوکوموتیو چمدان را با آن بیرون می‌کشد. در پوشهٔ آبی مدرک بی‌گناهی واتسون و سکهٔ هاوند را پیدا می‌کنید."
          : "قطار در برف متوقف می‌شود. واتسون پیش از سوختن اسناد، پوشهٔ آبی را از روی کوره برمی‌دارد. مدرک بی‌گناهی او و سکهٔ هاوند داخل پوشه‌اند.",
        en: last
          ? "The coaches separate. With the diplomat’s help, Watson recovers the folder before the engine falls into the gorge."
          : "The train stops in the snow. Watson saves the folder from the furnace.",
        reply: ["The papers prove my innocence! What does this bronze coin mean?", "این اسناد بی‌گناهی‌ام را ثابت می‌کنند! این سکهٔ برنزی چه معنایی دارد؟"],
      };
    case "B2":
      return {
        fa: last
          ? "گلوله به کپسول می‌خورد و ونس زخمی می‌شود. نگهبانانی که نجات داده بودید او را از آتش بیرون می‌کشند. واتسون به زخم او می‌رسد و شما پوشهٔ دوم و برگهٔ زرکوب را سالم پس می‌گیرید."
          : "با شکستن محور چرخ، کالسکه در گل می‌ایستد. ونس را نجات می‌دهید و پوشهٔ دوم را پس می‌گیرید. در جیب استرلینگ یک برگهٔ زرکوب پیدا می‌کنید.",
        en: last
          ? "A canister ignites and Vance is injured. The guards you saved rescue him and recover the folder."
          : "The axle breaks. You rescue Vance and recover the second folder.",
        reply: ["Look at the seal on this page, Holmes!", "هلمز، نشان روی این برگه را ببین!"],
      };
    case "C1":
      return {
        fa: (last
          ? "عصا چرخ‌دنده‌ها را می‌شکند و ساعت از کار می‌افتد، اما گارد سلطنتی دارلینگتون را پیش از ارسال رمزها دستگیر می‌کند."
          : "دارلینگتون را خلع سلاح می‌کنید و زنگ ساعت به‌آرامی به صدا درمی‌آید.") +
          (missed(7) ? " کپسول را از او پس می‌گیرید." : " دفترچهٔ تاج در امان است.") +
          " در جیبش نامهٔ سرخ موریارتی را پیدا می‌کنید.",
        en: last
          ? "The gears break, but the guards seize Darlington before he can transmit the codes."
          : "You disarm Darlington, protect the codes and recover Moriarty’s letter.",
        reply: ["Darlington was working for Moriarty! Look at the red envelope.", "دارلینگتون برای موریارتی کار می‌کرد! پاکت سرخ را ببین."],
      };
    case "C2":
      return {
        fa: (last
          ? "موریارتی را با دستبند کنار صخره مهار می‌کنید. هر دو زخمی هستید، اما واتسون به‌موقع می‌رسد."
          : "با فن باریتسو موریارتی را به دره می‌اندازید.") +
          (missed(7)
            ? " اسید چند صفحه را سوزانده، اما از روی بخش‌های خوانا می‌توانید اعضای شبکه را شناسایی کنید."
            : " پروندهٔ سرخ سالم است و اسنادش برای افشای شبکه کافی است.") +
          (missed(5) ? " با از بین رفتن پل، گروه نجات شما را از مسیر کوهستان برمی‌گرداند." : ""),
        en: (last ? "Moriarty is in handcuffs." : "Moriarty falls into the abyss.") +
          (missed(7) ? " The dossier is damaged, but enough evidence survives." : " The dossier is intact."),
        reply: ["We have enough evidence to dismantle the syndicate, Holmes.", "هلمز، برای از هم پاشیدن شبکه مدرک کافی داریم."],
      };
  }
}

function victoryScene(stage: DetectiveStage, review: Review, ending: DetectiveStageEnding) {
  if (!review.mistakes.length) return { ...stage, ending };
  const { fa, en, reply } = recoveredCase(stage.cefr, review);
  const titleFa = "پرونده با موفقیت حل شد";
  const victory = {
    ...ending, titleFa, titleEn: "Case solved", badgeTitleFa: "🎖️ پیروزی در پرونده",
    climaxStoryFa: fa, climaxStoryEn: en,
  };
  return withOutcomeScene(stage, victory, reply);
}

function withOutcomeScene(stage: DetectiveStage, ending: DetectiveStageEnding, [en, fa]: string[]) {
  const { cefr, cutscene } = stage;
  const { titleFa, titleEn, climaxStoryFa } = ending;
  return {
    ...stage, titleFa, titleEn, storyIntroFa: climaxStoryFa, ending,
    cutscene: cutscene && {
      ...cutscene, titleFa, titleEn, imageSrc: ending.imageSrc,
      dialogues: [{
        speakerId: cefr === "A1" ? "white" : "watson",
        speakerNameFa: cefr === "A1" ? "کارآگاه وایت" : "دکتر واتسون",
        speakerAvatar: cefr === "A1" ? "🕵️" : "🩺", speakerRoleFa: "همراه شرلوک",
        textEn: en, textFa: fa, bubblePosition: "left" as const,
      }],
    },
  };
}

function failureScene(stage: DetectiveStage, review: Review, ending: DetectiveStageEnding) {
  const { cefr } = stage;
  const finalMistake = review.mistakes.includes(9);
  const reasons = review.mistakes.map(n => `اپیزود ${n} — ${consequences[cefr][n]}`).join("\n");
  const summaries: Record<CefrLevel, [string, string]> = {
    A1: ["وقتی قفل را باز می‌کنید، از لیلی فقط یک روبان صورتی به جا مانده است. در پشت سرتان بسته می‌شود.", "Lily is gone. The vault door slams shut."],
    A2: finalMistake
      ? ["با قطع سیم سفید، دود واگن را پر می‌کند. روی زمین پودری سفید مانده است.", "The white wire triggers the smoke." ]
      : ["سیم سیاه تایمر را متوقف می‌کند، اما شیر اضطراری به‌موقع قفل نمی‌شود و دود پخش می‌شود.", "The black wire stops the timer, but the unlocked valve releases smoke."],
    B1: finalMistake
      ? ["واگن‌ها می‌ایستند اما پوشهٔ آبی با لوکوموتیو به دره می‌افتد. روی برف سکهٔ هاوند را پیدا می‌کنید.", "The coaches stop, but the engine takes the folder into the gorge."]
      : ["قطار در برف می‌ایستد و مسافران نجات می‌یابند، اما پوشه روی کوره سوخته است. تنها سرنخ باقی‌مانده سکهٔ هاوند است.", "The train stops in the snow too late to save the folder from the furnace."],
    B2: finalMistake
      ? ["کپسول‌ها آتش می‌گیرند و ونس زخمی می‌شود. تنها بخشی از فرمول‌ها و یک برگهٔ زرکوب از آتش جان سالم به در می‌برند.", "A canister catches fire. Vance is injured and some formulas burn."]
      : ["با شکستن محور، کالسکه بدون انفجار می‌ایستد و ونس سالم است. اما شورشیان در زمان از دست رفته بخشی از فرمول‌ها را نابود کرده‌اند. برگهٔ زرکوب در جیب استرلینگ است.", "The axle breaks safely, but the rebels have already destroyed some formulas."],
    C1: finalMistake
      ? ["چرخ‌دنده‌ها می‌شکنند و ناقوس ناقص می‌نوازد. نگهبانان خائن را بازداشت می‌کنند و پاکت سرخ را می‌یابند.", "The gears break. The guards seize the traitor and find a red envelope."]
      : ["میله را از دست خائن می‌گیرید و ناقوس سالم می‌ماند، اما بخشی از رمزها پیش‌تر مخابره شده‌اند. در جیب او پاکت سرخی پیدا می‌کنید.", "You disarm the traitor, but part of the code has already been transmitted."],
    C2: [
      (finalMistake ? "موریارتی با دستبند کنار صخره افتاده و هر دو زخمی هستید." : "با فن باریتسو موریارتی را به دره می‌اندازید.") +
        (review.mistakes.includes(7) ? " بخشی از صفحات پروندهٔ سرخ سوخته است." : " پروندهٔ سرخ سالم است، اما بازگشت امن به لندن ممکن نیست."),
      (finalMistake ? "Moriarty is in handcuffs." : "Moriarty falls into the abyss.") +
        (review.mistakes.includes(7) ? " The dossier is damaged." : " The dossier is intact, but the return journey is unsafe."),
    ],
  };
  const [climaxStoryFa, climaxStoryEn] = summaries[cefr];
  const titleFa = "پرونده به نتیجه نرسید";
  const failure = {
    ...ending, titleFa, titleEn: "Case failed", badgeTitleFa: "شکست در پرونده",
    climaxStoryFa, climaxStoryEn,
    revealDialogueFa: [cefr === "A1" || cefr === "A2" || cefr === "C1" ? ending.revealDialogueFa : "", reasons]
      .filter(Boolean).join("\n\n"),
    revealDialogueEn: climaxStoryEn,
    nextTierHintFa: "برای حل پرونده از اولین تصمیم اشتباه دوباره تلاش کن.",
  };
  const [en, fa] = {
    A1: ["Open the door, Holmes. What can you see?", "در را باز کن هلمز. چه می‌بینی؟"],
    A2: ["Holmes, what is this white powder?", "هلمز، این پودر سفید چیست؟"],
    B1: ["We lost the folder, but I found this bronze coin.", "پوشه را از دست دادیم، اما این سکهٔ برنزی را پیدا کردم."],
    B2: ["Look at the royal seal on this page, Holmes.", "به نشان سلطنتی این برگه نگاه کن هلمز."],
    C1: ["Darlington was behind the mask! Look at this letter.", "دارلینگتون پشت نقاب بود! این نامه را ببین."],
    C2: ["We survived, Holmes, but the price was high.", "زنده ماندیم هلمز، اما بهای سنگینی پرداختیم."],
  }[cefr];
  const tasks = cefr === "A1" ? branchTasks(cefr, 10, "trap")! : stage.tasks;
  return {
    ...withOutcomeScene(stage, failure, [en, fa]),
    tasks: tasks.map(task => task.id === tasks[0].id && cefr === "B1" ? {
      ...task, speakerPromptEn: "Examine the bronze coin in the snow.",
      speakerPromptFa: "سکهٔ برنزی روی برف را بررسی کن.",
    } : task),
  };
}

export function resolveSherlockStage(stage: DetectiveStage, saved: SherlockDecisions): DetectiveStage & {
  ending?: DetectiveStageEnding;
} {
  const { cefr, levelNumber: n, possibleEndings } = stage;
  const review = reviewSherlockCase(cefr, saved);
  const { decisions } = review;
  if (possibleEndings && !review.missing) {
    const rescue = cefr === "A1";
    return review.won
      ? victoryScene(stage, review, rescue ? possibleEndings.ending2 : possibleEndings.ending1)
      : failureScene(stage, review, rescue ? possibleEndings.ending1 : possibleEndings.ending2);
  }
  const choiceId = decisions[n] ?? decisions[n - 1];
  const variant = stage.branchVariants?.find(v => v.conditionChoiceId === choiceId);
  const active = { ...stage, ...variant };
  if (n === 8 && cefr === "B1") {
    const opening = decisions[7] === "choice-3a"
      ? "با رمز دیپلمات دریچه را باز می‌کنید. واتسون سوزنبان را مهار کرده است."
      : "با قطع سیم قرمز، ریل مستقیم می‌ماند. دیپلمات بیهوش است و مجبورید قفل دریچه را بشکنید.";
    active.storyIntroFa = opening + " " + stage.storyIntroFa;
  }
  if (n === 8 && cefr === "B2" && decisions[7] === "choice-3b") {
    active.storyIntroFa = "پشت سرتان راه معدن بسته شده است. " + stage.storyIntroFa;
  }
  const tasks = branchTasks(cefr, n, choiceId) ?? active.tasks;
  return { ...active, tasks: stage.decisionPoint ? decisionReply(cefr, choiceId, tasks) : tasks };
}

// Recognition normally omits punctuation. Two opposing commands can have identical
// opening words ("Watson, cut the ..."), so a prefix alone is never sufficient.
function normalizeSpeech(text: string) {
  return text.toLowerCase().replace(/’/g, "'").replace(/\bwon't\b/g, "will not")
    .replace(/\b(can't|cannot)\b/g, "can not").replace(/n't\b/g, " not")
    .replace(/\b(i'm|we're|i've|it's|what's)\b/g, word => ({
      "i'm": "i am", "we're": "we are", "i've": "i have", "it's": "it is", "what's": "what is",
    }[word] ?? word))
    .replace(/'/g, "").replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/\bm ?i (six|6)\b/g, "mi6").replace(/\bdoctor\b/g, "dr");
}

export function matchSherlockSpeech(task: DetectiveSpeakingTask, spoken: string) {
  const words = " " + normalizeSpeech(spoken) + " ";
  const includes = (phrase: string) => words.includes(" " + normalizeSpeech(phrase) + " ");
  const model = normalizeSpeech(task.idealVoiceResponseEn);
  const wire = model.match(/\b(black|white) wire\b/);
  if (wire && (!includes(wire[1]) || includes(wire[1] === "black" ? "white" : "black"))) {
    return { matched: 0, accepted: false };
  }
  const authored = [model, ...task.alternativeResponsesEn.map(alt => normalizeSpeech(alt.phraseEn))];
  const answer = words.trim();
  if (!answer) return { matched: 0, accepted: false };
  if (authored.includes(answer)) return { matched: task.targetKeywords.length, accepted: true };
  if (task.fallbackChoices.slice(1).some(d => normalizeSpeech(d) === answer)) {
    return { matched: 0, accepted: false };
  }
  const negative = /\b(?:not|never|dont|doesnt|didnt|wont|isnt|wasnt|cant|cannot|shouldnt|mustnt)\b/;
  if (negative.test(answer) && !authored.some(a => negative.test(a))) return { matched: 0, accepted: false };
  const hits = task.targetKeywords.filter(kw => includes(kw.phrase) || kw.synonyms.some(includes));
  const matched = hits.length;
  if (authored.some(phrase => phrase && includes(phrase))) return { matched: task.targetKeywords.length, accepted: true };
  const count = answer.split(" ").length;
  const onlyQuestionStem = hits.every(k => /^(what|where|when|who|why|how)\b/.test(normalizeSpeech(k.phrase)));
  const accepted = count >= Math.min(3, model.split(" ").length) && matched > 0
    && (!onlyQuestionStem || matched === task.targetKeywords.length) && matched * 2 >= task.targetKeywords.length;
  return { matched, accepted };
}
