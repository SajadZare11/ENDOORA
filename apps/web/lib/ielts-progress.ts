import type { ExamAttempt, QuestionGradingResult } from "@endoora/contracts";

export const skills = ["listening", "reading", "writing", "speaking"] as const;
export type Skill = typeof skills[number];
export type Objective = {correct:number; total:number; band:number; blank?:number;
  parts?:{correct:number; total:number; part:number; blank:number}[]};
export type Scores = {listening:Objective; reading:Objective; writing?:number; speaking?:number;
  overall?:number; rubric?:Record<string,Record<string,number>>};
export type HistoryRow = {id:string; test:string; title:string; started:string; finished:string|null;
  reviewed:boolean; complete:boolean; general:boolean; scores?:Scores};

const validBand = (n:unknown): n is number => typeof n === "number" && n >= 0 && n <= 9 && Number.isInteger(n*2);
const day = 86_400_000;
export const skillNames = {listening:"شنیداری", reading:"خواندن", writing:"نگارش", speaking:"گفتار"};
export const coaching:Record<string,string> = {
  "Task achievement":"در تسک اول، نکته‌های خواسته‌شده را علامت بزن و پوشش هر نکته را در پاسخ بررسی کن.",
  "Task response":"موضع خود را در مقدمه روشن کن و برای هر دلیل یک مثال بیاور.",
  "Coherence and cohesion":"برای هر پاراگراف یک جملهٔ اصلی بنویس و ارتباط جمله‌های بعدی را با آن بررسی کن.",
  "Lexical resource":"سه واژهٔ تکراری را پیدا کن و با ترکیب‌های طبیعی‌تر جمله بساز.",
  "Grammatical range and accuracy":"پنج جمله را بازبینی کن و زمان فعل و تطابق فاعل و فعل را اصلاح کن.",
  "Fluency and coherence":"پاسخ بخش دوم را با یک دلیل و یک مثال ضبط کن و مکث‌های طولانی را دوباره گوش بده.",
  "Pronunciation":"دو جمله از ضبط خود را گوش بده و با تمرکز بر تکیهٔ واژه‌ها و پایان کلمات دوباره ضبط کن.",
};

export function progress(history:HistoryRow[], general:boolean, target:number, now:number) {
  const seen = new Set<string>();
  const recent = history.filter(row => row.general === general && row.finished && row.scores && row.test &&
    Date.parse(row.finished) <= now && now-Date.parse(row.finished) <= 90*day)
    .sort((a,b)=>Date.parse(b.finished!)-Date.parse(a.finished!))
    .filter(row => {
      if (seen.has(row.test)) return false;
      seen.add(row.test);
      return true;
    }).slice(0,5);
  const reviewed = recent.filter(r=>r.complete && r.reviewed && validBand(r.scores!.overall) &&
    skills.every(k=>validBand(k==="listening" || k==="reading" ? r.scores![k].band : r.scores![k])));
  const overall = reviewed.map(r=>r.scores!.overall!);
  const sorted = [...overall].sort((a,b)=>a-b);
  const mid = Math.floor(sorted.length/2);
  const estimate = sorted.length < 3 ? null :
    Math.round(sorted[mid]+sorted[sorted.length-1-mid])/2;
  const tracks = skills.map(skill=>{
    const points:{band:number; date:string; id:string}[] = [];
    const gaps = new Map<string,number>();
    const count = (label:string)=>gaps.set(label,(gaps.get(label)??0)+1);
    for (const row of recent) {
      const scores = row.scores!;
      let band;
      if (skill==="reading" || skill==="listening") {
        const section = scores[skill];
        if (!section || section.total !== 40 || section.blank === 40) continue;
        band = section.band;
        if (!validBand(band)) continue;
        const weakest = section.parts?.filter(p=>p.total>0 && p.correct<p.total)
          .sort((a,b)=>a.correct/a.total-b.correct/b.total)[0];
        if (weakest) count("بخش "+weakest.part);
      } else {
        if (!row.reviewed || !row.complete || !validBand(scores[skill])) continue;
        band = scores[skill];
        const parts = skill==="writing" ? ["task1","task2"] : ["speaking"];
        const weaknesses = new Set<string>();
        for (const part of parts) {
          for (const [label,value] of Object.entries(scores.rubric?.[part]??{})) {
            if (Object.hasOwn(coaching,label) && validBand(value) && value<target) weaknesses.add(label);
          }
        }
        weaknesses.forEach(count);
      }
      points.push({band,date:row.finished!,id:row.id});
    }
    const repeated = [...gaps].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1])[0];
    const latest = points[0]?.band;
    const change = points.length>1 ? latest-points[points.length-1].band : null;
    return {skill,points,latest,change,repeated};
  });
  return {tracks, estimate, overall, recent, met:overall.filter(b=>b>=target).length};
}

// Restoring a historical result can move it to the head of the local storage
// index. Order by completion time and never count repeats as different papers.
export function practicePatterns(attempts:ExamAttempt[], category:string, types:Map<string,string>) {
  const past = attempts.filter(a=>a.category===category && a.status==="submitted" &&
    (a.skill==="reading" || a.skill==="listening") && a.grading_results?.some(q=>String(q.user_answer??"").trim()))
    .sort((a,b)=>Date.parse(b.finished_at??b.started_at)-Date.parse(a.finished_at??a.started_at));
  const latest = new Map<string,QuestionGradingResult>();
  const seen = new Set<string>();
  const patterns = new Map<string,{skill:string; type:string; count:number; exams:Set<string>; total:number}>();
  for (const attempt of past) {
    const paper = attempt.skill+"/"+attempt.exam_id;
    if (seen.has(paper)) continue;
    seen.add(paper);
    for (const row of attempt.grading_results??[]) {
      if (latest.has(row.question_id)) continue;
      latest.set(row.question_id,row);
      const type = types.get(row.question_id);
      if (!type || !String(row.user_answer??"").trim()) continue;
      const key = attempt.skill+"/"+type;
      const group = patterns.get(key)??{skill:attempt.skill,type,count:0,exams:new Set<string>(),total:0};
      group.total++;
      if (!row.is_correct) {
        group.count++;
        group.exams.add(attempt.exam_id);
      }
      patterns.set(key,group);
    }
  }
  const repeated = [...patterns.values()].filter(group=>group.exams.size>=2)
    .sort((a,b)=>b.exams.size-a.exams.size || b.count/b.total-a.count/a.total || b.count-a.count);
  return {past,latest,repeated};
}
