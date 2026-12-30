import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, statSync } from "node:fs";
import { studentSuggestion } from "../apps/web/lib/student-suggestion.ts";

const focus = skill => ({ skill, priority: "high", score_percentage: 36 });
const path = {
  placement_completed: true,
  focus_areas: [focus("grammar"), focus("reading")],
  section_scores: [{ section: "reading", answered: 3 }],
};

test("Persian comprehension practice has matching choices, passages and playable sources", () => {
  const data = file => new URL(`../apps/web/data/${file}`, import.meta.url);
  const bank = JSON.parse(readFileSync(data("distractors/enriched_adaptive_questions.json"), "utf8"));
  const core = JSON.parse(readFileSync(data("placement/core-items.json"), "utf8"));
  for (const section of ["reading", "listening"]) {
    const items = bank.filter(item => item.section === section);
    assert.ok(items.length);
    for (const item of items) {
      const source = core.find(row => row.id === item.id);
      assert.equal(source.section, section);
      assert.equal(source.question, item.question);
      assert.equal(source.correct_option, item.correct_option);
      assert.equal(new Set(source.options).size, 4);
      assert.ok(source.options.includes(item.correct_option));
      if (section === "reading") assert.ok(source.passage?.trim());
      else {
        assert.ok(source.transcript?.trim());
        assert.match(source.audio_url, /^\/audio\/placement\/[^/]+\.wav$/);
        assert.ok(statSync(new URL(`../apps/web/public${source.audio_url}`, import.meta.url)).size > 44);
      }
    }
  }
});

test("only assessed priorities get a recommendation", () => {
  assert.equal(studentSuggestion({ ...path, placement_completed: false }), null);
  assert.equal(studentSuggestion({ ...path, section_scores: [] }), null);
  assert.equal(studentSuggestion({ ...path, focus_areas: [{ ...focus("reading"), priority: "maintenance" }] }), null);
  assert.equal(studentSuggestion(path).href, "/practice?skill=reading");
});

test("live practice evidence supports the model's first priority", () => {
  const suggestion = studentSuggestion({
    ...path, telemetry_profile: { skills: { grammar: { evidence_events: 2 } } },
  });
  assert.equal(suggestion.href, "/practice?skill=grammar");
  assert.match(suggestion.reason, /تمرین‌هایت/);
});

test("a repeated mistake links to corrections, excluding resolved or unrelated mistakes", () => {
  const issue = { skill: "reading", title_fa: "تشخیص موضوع متن", evidence_count: 3, status: "recurring" };
  const advice = change => studentSuggestion({
    ...path, telemetry_profile: { active_mistakes: [{ ...issue, ...change }] },
  });
  assert.equal(advice({}).href, "/mistakes");
  assert.ok(advice({}).reason.includes(issue.title_fa));
  for (const change of [{ status: "disputed" }, { status: "mastered" }, { skill: "writing" }, { evidence_count: 1 }]) {
    assert.equal(advice(change).href, "/practice?skill=reading");
  }
});

test("only known skills with a valid score can choose a local destination", () => {
  const destinations = {
    grammar: "/practice?skill=grammar", vocabulary: "/practice?skill=vocabulary",
    reading: "/practice?skill=reading", listening: "/listening", speaking: "/voice", writing: "/writing",
  };
  for (const [skill, href] of Object.entries(destinations)) {
    assert.equal(studentSuggestion({
      ...path, focus_areas: [{ ...focus(skill), action_href: "https://example.test" }],
      section_scores: [{ section: skill, answered: 1 }],
    }).href, href);
  }
  for (const skill of ["other", "constructor", "__proto__"]) {
    assert.equal(studentSuggestion({ ...path, focus_areas: [focus(skill)] }), null);
  }
  for (const score_percentage of [100, 102, -1, null, NaN]) {
    assert.equal(studentSuggestion({ ...path, focus_areas: [{ ...focus("reading"), score_percentage }] }), null);
  }
});

