import { libraryNotices, staffTraining } from "./general-reading.ts";
import type { IeltsExam, IeltsModule, IeltsSection } from "@endoora/contracts";
import { essay, letter } from "./writing-topics.ts";
import { listeningPractice } from "./listening-bank.ts";

function readingSection(section: IeltsSection): IeltsSection {
  const title = section.passage_title;
  const final = title.includes("Roman Concrete")
    ? ["Which industrial byproduct is mentioned as a cement substitute?", "Coal fly ash", "Glass fibres", "Steel bars"]
    : title.includes("Bioluminescence")
      ? ["What can cell biologists track using molecular beacons?", "Gene expression", "Ocean pressure", "Water temperature"]
      : ["What minimum share of a new civic site's footprint must be green under the proposed ratios?", "30%", "15%", "70%"];
  return {
    ...section,
    instructions: "Decide whether each statement is True, False or Not Given. Use one word or a number from the text for each gap. Choose one answer for each multiple-choice question.",
    passage_content: section.passage_content.replace(/<h2>.*?<\/h2>|<h3>.*?<\/h3>/g, ""),
    questions: section.questions.map(q => {
      if (q.question_number === 40) return {
        ...q, prompt: final[0], options: final.slice(1).map((text, i) => ({ id: "ABC"[i], text })),
        accepted_answers: ["A"], explanation: "Paragraph F identifies " + final[1] + ".", passage_reference: "Paragraph F",
      };
      if (q.prompt.startsWith("European municipal zoning")) return {
        ...q, prompt: "The zoning rules described in the passage require all new civic developments to allocate at least half their footprint to greenery.",
        accepted_answers: ["False", "F"], explanation: "Paragraph F sets the minimum at 30%, not 50%.", passage_reference: "Paragraph F", options: [],
      };
      return { ...q, prompt: q.prompt.replace(/\[blank_\d+\]/g, "[blank_" + q.question_number + "]"),
        options: q.question_type === "multiple_choice" ? q.options : [] };
    }),
  };
}

function writingPractice(module: IeltsModule, index: number, general: boolean, letterIndex: number): IeltsModule {
  const sections = module.sections.map((s, task) => {
    let text = s.passage_content;
    if (index >= 3 && task === 1) text = essay(index - 3);
    if (index >= 3 && task === 0 && general) text = letter(letterIndex);
    if (!general && !task) {
      const instructions = "Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.";
      if (index === 0) {
        text = "The table shows the share of electricity generated from three renewable sources in five countries. Each cell gives the percentages for 2010 and 2024, respectively.\n\n" + instructions +
          "\n\nCountry | Wind | Solar | Hydro\nFrance | 2 → 11 | 1 → 6 | 13 → 12\nSpain | 15 → 26 | 3 → 17 | 14 → 10\nGermany | 6 → 30 | 2 → 14 | 4 → 4\nItaly | 3 → 8 | 1 → 13 | 18 → 16\nAustria | 3 → 15 | 1 → 9 | 61 → 58";
      } else if (index === 1) {
        text += "\n\nCheck-in and tagging → Conveyor → Security scan\nClear bags → Sorting by flight → Loading onto aircraft\nFlagged bags → Manual inspection → Cleared bags return to sorting. Rejected bags are held for collection.";
      } else {
        const rows = ["France", "Spain", "Germany", "Italy", "Austria", "Portugal"].map((country, i) => {
          const base = (index * (i + 3) + i * 19) % 70;
          return [country, 80 + base, 95 + (base * 7) % 60, 5 + base % 15, 12 + (base * 3) % 35].join(" | ");
        });
        text = "The table compares municipal energy use (GWh) and investment in renewables (€ million) in six countries in 2000 and 2025.\n\n" + instructions +
          "\n\nCountry | GWh 2000 | GWh 2025 | €m 2000 | €m 2025\n" + rows.join("\n");
      }
    }
    return { ...s, passage_content: text, questions: [{ ...s.questions[0], prompt: text, accepted_answers: [] }] };
  });
  return { ...module, sections };
}

const discussions: Record<string, string[]> = {
  resource: ["What can learners gain from studying independently?", "How might schools make digital learning more accessible?", "Can an automated tutor replace a human mentor?"],
  problem: ["How should schools teach problem solving?", "When is teamwork more effective than working alone?", "What are the risks of relying on computers for difficult decisions?"],
  journey: ["How does high-speed rail change commuting habits?", "What are the environmental costs of low-cost air travel?", "Should public transport be free for everyone?"],
  teacher: ["What makes advice from a teacher useful?", "Can technology give pupils the same support as a mentor?", "How should schools prepare teachers for changes in technology?"],
  environmental: ["Why do some local environmental projects attract more volunteers than others?", "What should governments do when voluntary action fails?", "Who should pay for improvements to public spaces?"],
  decision: ["Why do some people find career decisions difficult?", "Should schools teach young people how to plan for uncertainty?", "How might changing employment patterns affect long-term plans?"],
  monument: ["Why do cities preserve old buildings?", "How can tourism threaten historic sites?", "Who should decide whether a building is worth protecting?"],
};

const interviews = [
  ["Books", "Where do you usually read?", "What kind of book would you give a friend?", "Have your reading habits changed since childhood?"],
  ["Food", "Who usually cooks in your home?", "What do you like to eat on special occasions?", "Is there a dish you would like to learn to make?"],
  ["Travel", "How do you usually get around your town?", "Do you enjoy long journeys?", "Where would you like to go next weekend?"],
  ["Photography", "What do you take photos of?", "How do you keep your favourite pictures?", "Do you prefer taking photos or being in them?"],
  ["Mornings", "What time do you usually get up?", "Which part of your morning do you enjoy?", "How are your weekends different?"],
  ["Music", "When do you listen to music?", "Have you ever played an instrument?", "How do you discover new songs?"],
  ["Parks", "Is there a park near your home?", "What do people do there?", "How could it be improved?"],
  ["Clothes", "What do you wear on a typical day?", "Do you enjoy shopping for clothes?", "Do you keep clothes you no longer wear?"],
  ["Friends", "Where do you usually meet your friends?", "What do you enjoy doing together?", "How do you stay in touch when you are busy?"],
  ["Weather", "What is the weather like where you live?", "Which season do you enjoy most?", "When did the weather last change your plans?"],
  ["Learning", "What did you enjoy learning as a child?", "Do you like studying with others?", "What skill would you like to develop next?"],
  ["Home", "Which room do you spend most time in?", "What can you see from your window?", "Would you change anything about your home?"],
  ["Hobbies", "What do you do in your free time?", "How did you start that hobby?", "Is it easy to make time for it?"],
  ["Languages", "Which languages do you hear every day?", "When do you use English?", "How do you remember new words?"],
  ["Shopping", "Do you prefer small shops or large stores?", "When did you last buy a gift?", "How do you decide what to buy?"],
  ["Work", "What do you do on a typical weekday?", "When do you concentrate best?", "How do you relax at the end of the day?"],
];

const cueNotes: Record<string, string[]> = {
  teacher: ["Who the person was", "When you needed advice", "What advice you received", "And explain how it affected you"],
  environmental: ["Where the project took place", "What its aims were", "How you helped", "And explain how successful it was"],
  decision: ["When you made the decision", "What alternatives you considered", "Who you asked for advice", "And explain what changed afterwards"],
  monument: ["Where the building is", "When you visited", "What it looks like", "And explain why it impressed you"],
};

function speakingParts(sections: IeltsSection[]) {
  const [intro, card, discussion] = sections;
  const items = (text: string) => Array.from(text.matchAll(/<li>(.*?)<\/li>|^- (.+)$/gm), m => m[1] || m[2]);
  const question = (s: IeltsSection) => s.questions[0].prompt.replace(/^Part \d[^:]*:\s*/, "");
  const cue = card.passage_content.includes("<li>") ? question(card) : card.passage_content.split("\n")[0];
  const topic = Object.keys(discussions).find(key => cue.includes(key));
  const first = items(intro.passage_content);
  return {
    first: first.length ? first : [question(intro), ...(
      cue.includes("journey") ? ["How do you usually spend the weekend?", "Which outdoor activity do you enjoy most?"] :
      cue.includes("problem") ? ["Where did you grow up?", "What do you usually do first in the morning?"] :
      ["What are you studying at the moment?", "What hobby would you like to try?"])],
    cue, bullets: (topic && cueNotes[topic]) || items(card.passage_content),
    last: topic ? discussions[topic] : [...items(discussion.passage_content).map(p =>
      p.endsWith("?") ? p : "What are your views on " + p.replace(/\.$/, "") + "?"), question(discussion)],
  };
}

// Compose whole passages with their own questions. Never shuffle isolated questions.
function placePassage(source: IeltsSection, target: IeltsSection): IeltsSection {
  const offset = (target.section_number - 1) * 13;
  return { ...source, id: target.id, module_id: target.module_id, section_number: target.section_number,
    passage_content: source.passage_content.replace(/<h3>.*?<\/h3>|<p class="lead-instruction">.*?<\/p>/g, ""),
    instructions: "Answer questions " + (offset + 1) + "–" + (offset + source.questions.length) +
      " based on this passage. For gaps, use one word or a number. For statements, choose the answer supported by the text.",
    questions: source.questions.map((q, idx) => {
      const n = offset + idx + 1;
      return { ...q, id: target.module_id + "-q" + n, question_number: n, section_id: target.id,
        prompt: q.prompt.replace(/\[blank_\d+\]/g, "[blank_" + n + "]") };
    }),
  };
}

export function buildPracticeSets(exams: IeltsExam[]): IeltsExam[] {
  const [first, second, generalReading] = exams.slice(0, 3).map(e => e.modules.find(m => m.skill === "reading")!);
  const short = [first.sections[0], second.sections[0], first.sections[1], second.sections[1]];
  const usedTopics = new Map<string, number>();
  const finalPassages = exams.slice(3).filter(e => e.category === "Academic")
    .map(e => e.modules.find(m => m.skill === "reading")!.sections[2]);
  let letterIndex = 0;
  let academicIndex = 0;
  return exams.map((exam, index) => {
    const general = exam.category === "General";
    const variant = index < 3 ? -1 : general ? letterIndex++ : academicIndex++;

    const modules = exam.modules.map(m => {
      if (m.skill === "listening") return listeningPractice(m, index);
      if (m.skill === "writing") return writingPractice(m, index, general, variant);
      if (m.skill === "speaking") {
        const { first, cue, bullets, last } = speakingParts(m.sections);
        const count = usedTopics.get(cue) ?? 0;
        usedTopics.set(cue, count + 1);
        const interview = index < 3 ? undefined : interviews[(count + Object.keys(discussions).findIndex(topic => cue.includes(topic)) * 3) % interviews.length];
        const texts = [(interview?.slice(1) ?? first).join("\n"), cue + "\nYou should say:\n- " + bullets.join("\n- "), last.join("\n")];
        return { ...m, sections: m.sections.map((s, part) => ({
          ...s, passage_content: texts[part],
          passage_title: part === 0 && interview ? "Part 1: " + interview[0] : s.passage_title,
          questions: [{ ...s.questions[0], prompt: texts[part], accepted_answers: [] }],
        })) };
      }
      if (m.skill !== "reading" || index < 3) return m;
      const sections = m.sections.map(readingSection);
      if (exam.category === "General") {
        // Everyday and workplace texts precede a longer general-interest passage.
        const firstTwo = generalReading.sections.slice(0, 2).map((s, i) => ({
          ...s, id: sections[i].id, module_id: m.id,
          questions: s.questions.map(q => ({ ...q, id: m.id + "-q" + q.question_number, section_id: sections[i].id })),
        }));
        if (variant >= 3) firstTwo[0] = libraryNotices(firstTwo[0]);
        if (variant >= 6) firstTwo[1] = staffTraining(firstTwo[1]);
        const third = sections[2];
        return { ...m, sections: [...firstTwo, { ...third,
          passage_content: third.passage_content.replace("27–40", "28–40"),
          questions: third.questions.slice(1),
        }] };
      }
      // Pair one of the four shorter passages with a different topic, then vary the final passage.
      const options = [...short, ...sections.slice(0, 2)];
      const firstPassage = options[variant % options.length];
      const otherTopics = options.filter(s => s !== firstPassage &&
        !(s.passage_title.includes("Urban") && firstPassage.passage_title.includes("Urban")));
      const secondPassage = otherTopics[Math.floor(variant / options.length) % otherTopics.length];
      const thirdOptions = [sections[2], first.sections[2], second.sections[2]];
      const slot = Math.floor(variant / 6) % 3;
      const third = !slot && sections[2].passage_title.includes("Urban") &&
        [firstPassage, secondPassage].some(s => s.passage_title.includes("Urban")) ? readingSection(
          finalPassages.find(p => !p.passage_title.includes("Urban") &&
            ![firstPassage, secondPassage].some(s => s.passage_title === p.passage_title))!
        ) : thirdOptions[slot];
      return { ...m, sections: [firstPassage, secondPassage, third].map((s, i) => placePassage(s, sections[i])) };
    });
    const title = "Endoora · " + exam.category + " Practice " + String(index + 1).padStart(2, "0");
    const reading = modules.find(m => m.skill === "reading")!;
    return { ...exam, title, modules, total_duration_minutes: modules.reduce((sum, m) => sum + m.duration_minutes, 0),
      description: reading.sections.map(s => s.passage_title).join(" · ") };
  });
}
