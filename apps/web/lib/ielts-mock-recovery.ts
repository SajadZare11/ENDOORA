// Only text and choice deltas for the authenticated full mock in the current tab.
// Always load an active server attempt first. A local copy cannot extend its clock.
export type MockAnswers = Record<string, string | string[]>;
type Scope = {
  id:string; deadline:string; now:string; revision:number; answers:MockAnswers;
  current:{skill:string; tasks:{id:string;questions:{id:string;multiple:boolean}[]}[]};
};
type Change = {id:string; before?:string|string[]; value:string|string[]};
export type Recovered = {id:string; value:string|string[]; conflict:boolean};

function same(a:unknown,b:unknown) { return JSON.stringify(a)===JSON.stringify(b); }

function key(id:string) {
  // Matches the exam scratch keys cleared by client-storage on sign-out.
  return "exam_"+id+"_mock_recovery";
}

export function clearMockDraft(id:string) {
  try { window.sessionStorage.removeItem(key(id)); } catch { /* Storage may be disabled. */ }
}

export function writeMockDraft(attempt:Scope,owner:string|null,confirmed:MockAnswers,current:MockAnswers) {
  const edits:Change[] = [];
  for (const [id,value] of Object.entries(current)) {
    if (!same(confirmed[id],value)) edits.push({id,before:confirmed[id],value});
  }
  try {
    if (!edits.length) window.sessionStorage.removeItem(key(attempt.id));
    else window.sessionStorage.setItem(key(attempt.id),JSON.stringify({
      owner,skill:attempt.current.skill,deadline:attempt.deadline,revision:attempt.revision,edits
    }));
    return true;
  } catch {
    clearMockDraft(attempt.id);
    return false;
  }
}

export function recoverMockDraft(attempt:Scope,owner:string|null):Recovered[] {
  try {
    const raw = window.sessionStorage.getItem(key(attempt.id));
    if (!raw) return [];
    const draft = JSON.parse(raw);
    if (draft.owner!==owner || draft.skill!==attempt.current.skill || draft.deadline!==attempt.deadline ||
        !(Date.parse(attempt.now)<Date.parse(attempt.deadline)) ||
        !Number.isSafeInteger(draft.revision) || draft.revision<0 || draft.revision>attempt.revision ||
        !Array.isArray(draft.edits)) return [];
    const types = new Map<string,boolean>();
    const long = ["writing","speaking"].includes(attempt.current.skill);
    for (const task of attempt.current.tasks) {
      if (long) types.set(task.id,false);
      else for(const q of task.questions) types.set(q.id,!!q.multiple);
    }
    if (draft.edits.length>types.size) return [];
    const recovered:Recovered[] = [];
    for (const {id,before,value} of draft.edits) {
      if (!types.has(id)) return [];
      const valid = (x:unknown) => typeof x==="string" && x.length<=(long ? 20000 : 500);
      if (types.get(id) ? !Array.isArray(value) || value.length>40 || !value.every(valid) : !valid(value)) return [];
      types.delete(id);
      if (!same(value,attempt.answers[id])) {
        recovered.push({id,value,conflict:!same(before,attempt.answers[id])});
      }
    }
    return recovered;
  } catch {
    return [];
  }
}
