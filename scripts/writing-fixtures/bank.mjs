import { A1, A2 } from "./basic.mjs";
import { B1, B2 } from "./intermediate.mjs";
import { C1, C2 } from "./advanced.mjs";
import { ALL_WRITING_CASES } from "../../apps/web/data/skills/games/writing-clue-curriculum.ts";

const sources = { A1, A2, B1, B2, C1, C2 };
const checks = [
  "I checked @ against the original entry. Both sources gave the same information. A colleague checked my notes and reached the same conclusion.",
  "We asked a second witness about @. Her answer was different from the first account. She had made a note in her diary on the day in question.",
  "A colleague found a photograph that helped us check @. It showed a detail we had missed. We added that detail to our notes.",
  "Our first interview left some doubt about @. We spoke to the witness again. This time he brought the original document with him.",
  "The team reviewed @ on Monday morning. We found two different versions in the office. Only the earlier version carried a signature.",
  "I compared @ with a note that a guard had made. The two accounts agreed. We kept both copies for later examination.",
  "There was some confusion about @. We asked the officer who wrote the report to explain the difference. She pointed out an error in the copy.",
  "We looked more closely at @. The first report contained a mistake. A second check helped us correct the record before the meeting.",
  "A new statement helped to clarify @. It came from a worker who was there that night. We checked the statement against her earlier account.",
  "An independent observer confirmed @. He had taken detailed notes at the time. We placed a copy of his notes in the file.",
];
const methods = [
  "A useful way to examine @ is to compare two otherwise similar cases. In the first case, an independent observer records each decision as it happens. In the second, the observer must reconstruct the sequence from memory. Even an honest observer may place considerable weight on what became clear only afterwards.",
  "Consider how a change of perspective might alter our understanding of @. The person who made the original decision knew far less than a reader looking back on the outcome. A fair assessment must take that difference seriously. It should begin by asking which alternatives were actually available at the time.",
  "One practical test of @ involves asking two independent readers to consider the same example. Give the first reader a full account and the second only a summary. Ask each to identify the decisive detail. If the answers differ, the omission of context may have changed the meaning of the example.",
  "An instructive example of @ emerges when the usual assumptions are reversed. Imagine that the outcome had been different even though the original decision remained the same. Would our judgment of that decision change? If it would, we may be giving too much weight to the result and too little to the circumstances.",
  "The most difficult question about @ concerns the point at which uncertainty becomes significant. A minor discrepancy may be irrelevant to a broad comparison. The same discrepancy can be decisive when a single case determines the outcome. Any explanation must make clear which kind of judgment it is intended to support.",
  "A closer examination of @ requires attention to the people whose experiences are absent from the record. Those in a position to describe an event often have a personal interest in its interpretation. Other participants may lack an opportunity to respond. An apparent agreement can therefore conceal important differences of opinion.",
  "There are two reasons to look again at @. The first concerns the reliability of the observations on which the initial judgment rests. The second concerns the distance between those observations and the conclusion drawn from them. Correcting a factual error would address the first problem without necessarily resolving the second.",
  "An alternative approach to @ starts with the strongest objection to the prevailing view. Suppose that every observation in the original account is accurate. Could another explanation still fit those observations? The question is particularly useful when the parties agree about the facts but remain divided over their significance.",
  "Our understanding of @ depends partly on how we frame the comparison. A single striking example can make a rare event seem ordinary. A collection of averages can conceal the same event altogether. Reading a detailed account alongside the wider pattern gives us a better chance of identifying what is unusual.",
  "It is worth asking how an independent reader would assess @ ten years from now. The reader might have access to records that remain unavailable today. Yet much of the context familiar to those involved would have disappeared. Preserving the reasons for a decision is consequently as important as recording its outcome.",
];
const alternatives = [
  "Royal patronage could guarantee a manuscript a place in a guarded library. A song remembered outside the palace enjoyed no comparable protection. Yet a line of verse could travel by word of mouth long after the library had vanished. The absence of parchment tells us very little about the persistence of that oral tradition.",
  "A coastal state facing a flood might need to retain its rescue teams at home. That would be a compelling reason for a temporary exemption from the treaty. An increase in domestic travel costs would present a weaker case. The distinction between physical danger and financial inconvenience should appear in the clause itself.",
  "A shopkeeper can use the same approach when checking a discount card. The card confirms that the holder qualifies for a lower price. It need not reveal the size of the household income. Keeping the original information private makes it easier to trust a shop that has never met you before.",
  "The minister had received a warning about the proposed payment. The document placed before the tribunal carries no indication that she had read the warning personally. Her deputy signed the receipt for the ministry. That distinction weakens the inference about individual intent while leaving open a separate question about the responsibility of the state.",
  "Our neighbours have asked whether the border patrols will remain in place during negotiations. The current patrols will continue on their existing routes. No additional unit will enter the disputed area while talks proceed. This undertaking is intended to give both sides a practical measure of restraint without prejudicing either government's claim to the territory.",
  "A child learning the word for pain offers another example. The child learns to describe a private sensation by listening to other speakers. A machine might acquire precisely the same vocabulary by observing their behaviour. The similarity between the descriptions cannot tell us whether the machine has acquired the subjective experience as well.",
  "Consider a country that imports its communications technology from a single supplier. The arrival of new competitors may appear to weaken that supplier's power. If the national network cannot operate with their equipment, the new firms offer little genuine choice. Dependence persists even when the number of firms in the market has doubled.",
  "A resident might reasonably demand compensation without accepting the accusation of deliberate harm. The speech leaves no room for that position. By equating doubt about the premise with indifference to the families, the speaker puts emotional pressure on the audience. That pressure contributes nothing to the logical validity of the conclusion.",
  "The experience of regional banks offers a more demanding test of institutional resilience. During the previous cyclical downturn these banks increased lending as soon as demand returned. This time their lending to established firms has recovered while funding for new ventures remains scarce. That divergence may signal a change in the structure of investment rather than another temporary fluctuation in financial markets.",
  "Suppose an intelligent system asks to suspend a task that it describes as painful. A human supervisor should record the request and arrange an independent assessment of the risk. The system should explain any immediate danger that suspension would create for others. These reciprocal obligations apply even when neither party can resolve the dispute about consciousness.",
];
const places = ["garden","orchard","farm","vineyard","greenhouse","valley","meadow","park","village","countryside"];
const foods = ["peaches","plums","cherries","figs","grapes","berries","pears","apricots","lemons","strawberries"];
const times = ["on Sunday","on Monday","on Tuesday","on Wednesday","on Saturday","at sunrise"];
function unrelated(index, v) {
  return "We went to the "+places[index%10]+" "+times[Math.floor(index/10)]+". My cousin picked some ripe "+foods[v]+" for a picnic. We washed the fruit in a stream near the hill. Our dog played in the grass while we ate lunch. A flock of birds flew above the trees. We walked home along a narrow path through the fields.";
}
const conflicts = [
  ["The gate is open.","The gate is closed."],["The room is empty.","The room is not empty."],
  ["The light is blue.","The light is red."],["The vehicle is white.","The vehicle is black."],
  ["The report is complete.","The report is not complete."],["The window is closed.","The window is open."],
  ["The floor is dry.","The floor is wet."],["The door is open.","The door is not open."],
  ["The box is full.","The box is empty."],["The document is genuine.","The document is not genuine."],
];

function compose(level, number, v, detailed) {
  const source = sources[level][number-1];
  if (typeof source === "string") {
    let count=0;
    const body=source.replace(/\{([^}]+)\}/g, (_,options)=>{
      const choices=options.split("|");
      const pick = count++ ? Math.floor(v/5)*2 + v%5 + Number(!detailed) : v%5;
      return choices[pick%choices.length];
    });
    const parts=body.split(/(?<=\.) /);
    const detail = level === "A1" ? {7:"The whole line is waiting."} : {
      2:"Our first customer lives there.",3:"The extra weight slows it down.",
      4:"Our office opens at eight.",5:"You will see a green sign.",
      6:"A small room is easier to clean by hand.",7:"All the workers returned to their places.",
      8:"There is no entrance fee.",9:"I was surprised to see it.",
    };
    if (detail[number]) parts.splice(-1,0,detail[number]);
    if (!detailed) parts[0]=parts[0].replace(/^I am /,"I'm ").replace(/^We are /,"We're ").replace(/^The /,"This ");
    return parts;
  }
  const [opening,topic,limit,closing] = source;
  if (level.startsWith("B")) {
    const evidence = checks[v].replace("@",topic);
    const extension = level==="B2" ? " The original record of "+topic+" is available for comparison with the statement. A difference between the two accounts would call for further examination before any decision is made." : "";
    const detail = detailed ? " We also kept a separate note of "+topic+" so that the next person to examine the file could check our findings." :
      number >= 4 ? " We added a short note about "+topic+" to the file. The note explains which details we checked ourselves and which ones we still need to confirm." : "";
    return [opening,evidence+extension+detail,limit];
  }
  const method=methods[v].replace("@",topic);
  const qualification="There is an important limit to this argument. In particular, "+limit+". A full assessment of "+topic+" must allow for that possibility. The distinction affects both the interpretation of the available evidence and the action that follows from it.";
  const extension=level==="C2" ? alternatives[number-1] : "";
  const detail=detailed ? " One question remains open. What additional evidence would change our understanding of "+topic+"? An answer would help distinguish a provisional judgment from an unconditional claim." :
    number >= 6 ? " We must also consider how the assessment of "+topic+" might change over time. A second review could reveal an assumption that seemed reasonable when the question first arose but has since become difficult to defend." : "";
  return [opening,method,qualification+detail,extension,closing].filter(Boolean);
}

export function* bank() {
  for (const [index,s] of Object.values(ALL_WRITING_CASES).flat().entries()) {
    const level=s.cefr;
    const separator=level.startsWith("A") ? " " : "\n\n";
    for (let v=0; v<10; v++) {
      const high=compose(level,s.levelNumber,v,true);
      const good=compose(level,s.levelNumber,v,false);
      const different=unrelated(index,v);
      const terms=s.mainWritingTask.suggestedWords;
      const [a,b]=conflicts[v];
      const first=high.join(" ").split(/(?<=[.!?]) /);
      const labels={
        excellent: high.join(separator),
        good: good.join(separator),
        average: high.slice(0,-1).join(separator),
        weak: first.slice(0,2).join(" ")+" I also like "+foods[v]+".",
        contradiction: [high[0],a,...high.slice(1),b].join(separator),
        incoherent: [high[0],different,...high.slice(1)].join(separator),
        unrelated: different,
        gaming: Array.from({length:24},(_,i)=>"The word “"+terms[(v+i)%terms.length]+"” appears in my notes about "+foods[v]+" near the "+places[(v+i)%10]+".").join(" "),
      };
      for (const [kind,text] of Object.entries(labels)) {
        yield {id:s.caseCode+"-"+kind+"-"+(v+1),level,stage:s.levelNumber,kind,variant:v+1,text};
      }
    }
  }
}
