"""Import the same practice sets as the web catalog for independent review."""
import json
import os
import re
import subprocess
from html import unescape
from itertools import groupby
from pathlib import Path
from tempfile import TemporaryDirectory

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "endoora_api.settings.development")

import django
django.setup()

from django.db import transaction
from accounts.models import User
from ielts.models import (
    IELTSTest,
    IELTSTestType,
    IELTSTestStatus,
    IELTSSection,
    IELTSPassageTask,
    IELTSQuestionGroup,
    IELTSQuestion,
    IELTSQuestionType,
    MANDATORY_IELTS_DISCLAIMER,
)

QUESTION_TYPE_MAP = {
    "multiple_choice": IELTSQuestionType.MULTIPLE_CHOICE_SINGLE,
    "multiple_choice_multiple_answers": IELTSQuestionType.MULTIPLE_CHOICE_MULTIPLE,
    "fill_in_the_blank": IELTSQuestionType.NOTE_FORM_COMPLETION,
    "true_false_not_given": IELTSQuestionType.TRUE_FALSE_NOT_GIVEN,
    "yes_no_not_given": IELTSQuestionType.YES_NO_NOT_GIVEN,
    "matching_headings": IELTSQuestionType.MATCHING_HEADINGS,
    "matching_features": IELTSQuestionType.MATCHING_FEATURES,
    "map_labelling": IELTSQuestionType.DIAGRAM_MAP_LABELLING,
}


def plain_text(text):
    blocks = re.sub(r"<(?:br\s*/?|/p|/h[1-6]|/li)>", "\n", text, flags=re.I)
    return unescape(re.sub(r"<[^>]*>", "", blocks)).strip()


def attach_transcripts(items, directory):
    """Join private timestamped transcripts to imported drafts by exact track ID."""
    for item in items:
        listening = next((m for m in item["modules"] if m["skill"] == "listening"), None)
        if not listening:
            continue
        for part in listening["sections"]:
            match = re.fullmatch(r"/ielts-papers/(\d+-\d+-([1-4]))\.mp3", part["audio_url"])
            if not match or int(match[2]) != part["section_number"]:
                raise ValueError(f"Unexpected track in {item['id']}")
            segments = json.loads((directory / (match[1] + ".json")).read_text(encoding="utf-8"))
            if not segments or any(not 0 <= s[0] < s[1] or not isinstance(s[2], str) for s in segments):
                raise ValueError(f"Invalid transcript for {match[1]}")
            part["transcript"] = "\n".join(s[2].strip() for s in segments if s[2].strip())
            if not part["transcript"]:
                raise ValueError(f"Empty transcript for {match[1]}")


@transaction.atomic
def import_set(item, author):
    # Do not replace editorial changes, active attempts or previously released versions.
    audio_source = next((m.get("listening_source") for m in item["modules"] if m["skill"] == "listening"), None)
    title = item["title"] + (" · " + audio_source if audio_source else "")
    if any(m.get("reading_source") for m in item["modules"]):
        title += " · Four skills"
    existing = IELTSTest.objects.select_for_update().filter(title_en=title).first()
    if existing:
        if (existing.status == IELTSTestStatus.DRAFT and not existing.is_locked
                and existing.author_id == getattr(author, "pk", None)
                and existing.copyright_source.startswith(f"Endoora practice set {item['id']} –")):
            parts = next((m["sections"] for m in item["modules"] if m["skill"] == "listening"), [])
            section = existing.sections.select_for_update().filter(section_type="listening", audio_script="").first()
            if section and len(parts) == 4 and all(p.get("transcript") and p.get("audio_url") for p in parts):
                tracks = [(t.order, t.metadata.get("audio_url")) for t in
                          section.passages_tasks.select_for_update().order_by("order")]
                if tracks == [(p["section_number"], p["audio_url"]) for p in parts]:
                    section.audio_script = "\n\n".join(p["transcript"] for p in parts)
                    section.save(update_fields=["audio_script"])
        return False
    test = IELTSTest.objects.create(
        title_en=title, title_fa=f"تمرین {title}",
        test_type=IELTSTestType.ACADEMIC if item["category"] == "Academic" else IELTSTestType.GENERAL_TRAINING,
        status=IELTSTestStatus.DRAFT, author=author,
        copyright_source=f"Endoora practice set {item['id']} – source and audio review pending",
        disclaimer_label=MANDATORY_IELTS_DISCLAIMER, total_duration_minutes=item["total_duration_minutes"],
    )
    for order, module in enumerate(item["modules"], 1):
        skill = module["skill"]
        parts = module["sections"]
        section = IELTSSection.objects.create(
            test=test, section_type=skill, order=order, duration_minutes=module["duration_minutes"],
            audio_media_url=module.get("audio_url") or "",
            audio_script="\n\n".join(p.get("transcript", "") for p in parts).strip() if skill == "listening" else "",
            instructions_en="Play each recording separately. Follow the instructions on the question sheets." if skill == "listening" else
                            "Follow the word limits and instructions on each page." if skill == "reading" else "",
        )
        for part in parts:
            number = part["section_number"]
            task = IELTSPassageTask.objects.create(
                section=section, order=number, title=part["passage_title"],
                content_text=plain_text(part["passage_content"]),
                word_count=(150 if number == 1 else 250) if skill == "writing" else 0,
                metadata={
                    "audio_url": part.get("audio_url", ""),
                    "paper_pages": part.get("paper_pages", []),
                    "any_order": {str(q["question_number"]): q["answer_group"] for q in part["questions"]
                                  if q.get("answer_group")},
                } if part.get("paper_pages") or skill == "listening" else {},
            )
            if skill in ("writing", "speaking"):
                continue
            groups = groupby(part["questions"], key=lambda q: q["question_type"])
            for index, (kind, questions) in enumerate(groups, 1):
                group = IELTSQuestionGroup.objects.create(
                    passage_task=task, order=index, question_type=QUESTION_TYPE_MAP[kind],
                    instructions=part.get("instructions") or "Answer all questions.",
                )
                options = {"true_false_not_given": ["True", "False", "Not Given"],
                           "yes_no_not_given": ["Yes", "No", "Not Given"]}.get(kind)
                IELTSQuestion.objects.bulk_create([
                    IELTSQuestion(group=group, question_number=q["question_number"],
                                  prompt_text=re.sub(r"\[blank_\d+\]", "____", q["prompt"]),
                                  options=options or q.get("options", []), correct_answers=q["accepted_answers"],
                                  explanation=q["explanation"], max_score=1)
                    for q in questions
                ])
    return True


def seed_django_ielts():
    root = Path(__file__).resolve().parents[2]
    with TemporaryDirectory() as folder:
        export = Path(folder) / "sets.json"
        subprocess.run(["node", "--experimental-strip-types", "scripts/seed-ielts.ts", str(export)],
                       cwd=root, check=True)
        items = json.loads(export.read_text(encoding="utf-8"))
    if directory := os.getenv("ENDOORA_IELTS_TRANSCRIPTS"):
        attach_transcripts(items, Path(directory))
    else:
        print("No private transcript directory configured. Drafts missing audio scripts cannot be released.")
    author = User.objects.filter(is_staff=True).first()
    created = sum(import_set(item, author) for item in items)
    print(f"Imported {created} drafts for review. Skipped {len(items) - created} existing sets.")


if __name__ == "__main__":
    seed_django_ielts()
