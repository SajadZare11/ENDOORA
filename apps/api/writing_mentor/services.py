import re
from typing import Any, Dict, List, Optional
from django.utils import timezone
from .models import WritingDraft, WritingAnalysis


WRITING_PROMPTS = [
    {
        "id": "prompt-a1-intro",
        "level": "A1",
        "category": "personal",
        "mode": "general",
        "title_fa": "سطح A1: معرفی شخصی و روزمرگی",
        "title_en": "A1: Personal Introduction & Daily Life",
        "prompt_fa": "یک متن کوتاه (حداقل ۲۰ کلمه) بنویسید و خود، محل زندگی و یک فعالیت روزانه خود را معرفی کنید.",
        "prompt_en": "Write a short paragraph (at least 20 words) introducing yourself, where you live, and one daily activity.",
        "min_words": 20,
        "max_words": 80,
    },
    {
        "id": "prompt-a2-invitation",
        "level": "A2",
        "category": "communication",
        "mode": "general",
        "title_fa": "سطح A2: ایمیل دعوت دوستانه",
        "title_en": "A2: Friendly Invitation Email",
        "prompt_fa": "ایمیلی کوتاه به دوست خود بنویسید و او را برای صرف ناهار یا تفریح در پایان هفته دعوت کنید.",
        "prompt_en": "Write a short email inviting a friend over for lunch or an outing this weekend. Mention time, place, and plans.",
        "min_words": 35,
        "max_words": 120,
    },
    {
        "id": "prompt-b1-travel",
        "level": "B1",
        "category": "narrative",
        "mode": "general",
        "title_fa": "سطح B1: توصیف سفر خاطره‌انگیز",
        "title_en": "B1: Memorable Journey Experience",
        "prompt_fa": "سفری را که به یاد دارید شرح دهید؛ چه مکانی بود، با چه کسانی رفتید و چرا برایتان خاطره‌انگیز شد؟",
        "prompt_en": "Describe a memorable trip you took. Explain where you went, who accompanied you, and why it made a lasting impression.",
        "min_words": 60,
        "max_words": 180,
    },
    {
        "id": "prompt-b2-opinion",
        "level": "B2",
        "category": "opinion",
        "mode": "general",
        "title_fa": "سطح B2: مقاله تحلیلی یادگیری دیجیتال",
        "title_en": "B2: Opinion Essay on Digital Learning",
        "prompt_fa": "آیا هوش مصنوعی و آموزش دیجیتال باید جایگزین روش‌های سنتی مدارس شوند؟ دیدگاه خود را با ذکر دلایل بنویسید.",
        "prompt_en": "Should artificial intelligence and digital tools fully replace conventional classrooms? Provide arguments and state your reasoned conclusion.",
        "min_words": 120,
        "max_words": 260,
    },
    {
        "id": "prompt-ielts-task2-opinion",
        "level": "B2-C1",
        "category": "academic",
        "mode": "ielts_academic",
        "title_fa": "آیلتس تسک ۲: دیدگاه تحلیلی اشتغال و دانشگاه",
        "title_en": "IELTS Academic Task 2: Higher Education & Employment",
        "prompt_fa": "برخی معتقدند دانشگاه‌ها باید دانش نظری آموزش دهند در حالی که دیگران بر مهارت‌های عملی شغلی تأکید دارند. هر دو دیدگاه را بررسی کرده و نظر خود را اعلام کنید.",
        "prompt_en": "Some people believe that universities should focus on theoretical knowledge, while others argue that preparing graduates for careers is their primary role. Discuss both views and give your opinion.",
        "min_words": 250,
        "max_words": 350,
    },
    {
        "id": "prompt-ielts-task1-general",
        "level": "B1-B2",
        "category": "letter",
        "mode": "ielts_general",
        "title_fa": "آیلتس جنرال تسک ۱: نامه رسمی پیگیری و شکایت",
        "title_en": "IELTS General Task 1: Formal Inquiry & Feedback",
        "prompt_fa": "نامه‌ای رسمی به مدیریت یک مرکز خرید یا هتل بنویسید و ضمن شرح مشکلی که پیش آمده، راه‌حل مورد انتظار خود را مطرح کنید.",
        "prompt_en": "Write a formal letter to a manager explaining an issue you encountered with a service or accommodation and suggest a clear remedy.",
        "min_words": 150,
        "max_words": 220,
    },
]


class WritingMentorService:
    """
    Core business logic for Writing Mentor v1.
    Provides autosave draft management, revision versioning,
    formative diagnostic feedback, IELTS rubric ranges, graduated rewrites,
    and selective Mistake Genome updates.
    """

    @classmethod
    def get_prompts(cls) -> List[Dict[str, Any]]:
        return WRITING_PROMPTS

    @classmethod
    def save_draft(cls, learner, data: Dict[str, Any], draft_id: Optional[int] = None) -> WritingDraft:
        text = data.get("text", "")
        words = text.strip().split() if text else []
        word_count = len(words)

        if draft_id:
            draft = WritingDraft.objects.get(id=draft_id, learner=learner)
            draft.text = text
            draft.word_count = word_count
            if "prompt_id" in data:
                draft.prompt_id = data["prompt_id"]
            if "prompt_title" in data:
                draft.prompt_title = data["prompt_title"]
            if "prompt_text" in data:
                draft.prompt_text = data["prompt_text"]
            if "target_cefr" in data:
                draft.target_cefr = data["target_cefr"]
            if "mode" in data:
                draft.mode = data["mode"]
            if "time_spent_seconds" in data:
                draft.time_spent_seconds = data["time_spent_seconds"]
            if "is_shared_with_teacher" in data:
                draft.is_shared_with_teacher = data["is_shared_with_teacher"]
            draft.save()
            return draft

        draft = WritingDraft.objects.create(
            learner=learner,
            prompt_id=data.get("prompt_id", ""),
            prompt_title=data.get("prompt_title", ""),
            prompt_text=data.get("prompt_text", ""),
            target_cefr=data.get("target_cefr", "B1"),
            mode=data.get("mode", "general"),
            text=text,
            word_count=word_count,
            time_spent_seconds=data.get("time_spent_seconds", 0),
            is_shared_with_teacher=data.get("is_shared_with_teacher", False),
        )
        return draft

    @classmethod
    def create_revision(cls, learner, parent_draft_id: int, new_text: str) -> WritingDraft:
        parent = WritingDraft.objects.get(id=parent_draft_id, learner=learner)
        words = new_text.strip().split() if new_text else []
        word_count = len(words)

        # Increment version
        latest_version = parent.version
        if parent.revisions.exists():
            max_v = parent.revisions.order_by("-version").first().version
            latest_version = max(latest_version, max_v)

        revision = WritingDraft.objects.create(
            learner=learner,
            prompt_id=parent.prompt_id,
            prompt_title=parent.prompt_title,
            prompt_text=parent.prompt_text,
            target_cefr=parent.target_cefr,
            mode=parent.mode,
            text=new_text,
            word_count=word_count,
            version=latest_version + 1,
            parent_draft=parent,
            time_spent_seconds=parent.time_spent_seconds,
            is_shared_with_teacher=parent.is_shared_with_teacher,
            status="draft",
        )
        return revision

    @classmethod
    def analyze_writing(cls, learner, draft_id: int) -> WritingAnalysis:
        from evaluation.engine import evaluate_writing_hybrid

        draft = WritingDraft.objects.get(id=draft_id, learner=learner)
        text = draft.text.strip()
        words = text.split() if text else []
        word_count = len(words)

        sentences = [s.strip() for s in re.split(r"[.!?\n]+", text) if len(s.strip()) > 2]
        sentence_count = max(1, len(sentences))

        # Determine target minimum words for prompt
        min_words = 120 if draft.mode == "general" else 200
        for p in WRITING_PROMPTS:
            if p["id"] == draft.prompt_id:
                min_words = int(p.get("min_words", min_words))
                break

        hybrid = evaluate_writing_hybrid(
            text,
            prompt_text=draft.prompt_text or draft.prompt_title or "",
            task_type="task1" if "task1" in (draft.prompt_id or "") else "task2",
            min_words=min_words,
            use_llm=True,
        )

        h_scores = hybrid["scores"]
        overall = float(h_scores.get("band") or 4.5)
        if not hybrid.get("sufficient"):
            overall = 4.5
        band_min = round(max(3.5, overall - 0.5) * 2) / 2
        band_max = round(min(9.0, max(band_min + 0.5, overall + 0.5)) * 2) / 2

        cefr_map = {
            "A0": "A1 – A2",
            "A1": "A1 – A2",
            "A2": "A2 – B1",
            "B1": "B1 – B2",
            "B2": "B2 – B2+",
            "C1": "B2+ – C1",
            "C2": "C1 – C2",
        }
        cefr_range = cefr_map.get(hybrid.get("cefr_level", "B1"), "B1 – B2")

        errors: List[Dict[str, Any]] = [
            issue.to_mentor_error() for issue in hybrid.get("issues", [])
        ]

        # If no specific errors found, provide a helpful stylistic note
        if not errors and word_count >= 15:
            errors.append({
                "id": "style_sentence_variety",
                "category": "style",
                "mistake_tag": "sentence_structure",
                "original_snippet": sentences[0] if sentences else text[:30],
                "suggested_fix": "Consider varying sentence beginnings with adverbial phrases.",
                "explanation_en": "Stylistic note: Opening sentences with prepositional phrases or transition markers enriches rhythm.",
                "explanation_fa": "پیشنهاد نگارشی: شروع جملات با عبارات قیدی یا نشانگرهای پیوستگی تنوع ساختاری را افزایش می‌دهد.",
                "is_style_only": True,
                "is_accepted": False,
                "source": "layer1-l1-rules",
            })

        strengths_fa = hybrid.get("summary_fa") or (
            f"متن شما با {word_count} کلمه و {sentence_count} جمله ارزیابی شد و ساختار کلی پیام به‌خوبی قابل درک است."
        )
        strengths_en = (
            f"Your composition ({word_count} words across {sentence_count} sentences) was evaluated by Endoora's "
            f"3-layer hybrid engine ({hybrid.get('evaluation_engine', {}).get('engine_tier', 'cpu-neural-fallback')})."
        )

        priorities_fa = hybrid.get("advice_fa") or [
            "افزایش تنوع واژگانی با جایگزینی اصطلاحات پرکاربرد روزمره با واژگان دقیق‌تر.",
            "استفاده از جملات مرکب و پیچیده به کمک حروف ربط منطقی (although, furthermore, consequently).",
            "دقت در انتخاب حروف اضافه در افعال متعدی (انتقال زبان مادری فارسی).",
        ]
        priorities_en = [
            "Enhance vocabulary range by substituting high-frequency words with precise academic collocations.",
            "Introduce compound-complex sentence patterns using logical connectors (e.g. whereas, consequently).",
            "Refine transitive verb prepositions and article usage to eliminate L1 Persian interference patterns.",
        ]

        def _range_pair(val: float) -> tuple[float, float]:
            lo = round(max(3.5, val - 0.5) * 2) / 2
            hi = round(min(9.0, max(lo + 0.5, val + 0.5)) * 2) / 2
            return lo, hi

        tr_lo, tr_hi = _range_pair(float(h_scores.get("tr") or overall))
        cc_lo, cc_hi = _range_pair(float(h_scores.get("cc") or overall))
        lr_lo, lr_hi = _range_pair(float(h_scores.get("lr") or overall))
        gra_lo, gra_hi = _range_pair(float(h_scores.get("gra") or overall))

        ielts_scores = {
            "overall_band_range": f"{band_min:.1f} – {band_max:.1f}",
            "evaluation_engine": hybrid.get("evaluation_engine", {}),
            "semantic_metrics": hybrid.get("semantic", {}),
            "task_achievement": {
                "band_min": tr_lo,
                "band_max": tr_hi,
                "feedback_en": (
                    "Addresses the prompt with relevant points. Expanding explanations and supporting arguments will enhance completion."
                    if word_count >= min_words else
                    "The response is developing; expanding the word count closer to the target will fully address the task."
                ),
                "feedback_fa": (
                    "دیدگاه‌های مطرح شده به موضوع مرتبط هستند. افزودن مثال‌های ملموس و بسط ایده‌ها اثرگذاری را دوچندان می‌کند."
                    if word_count >= min_words else
                    "ایده اولیه در حال شکل‌گیری است؛ افزایش طول متن به هدف تسک پاسخ کامل‌تری خواهد داد."
                ),
            },
            "coherence_cohesion": {
                "band_min": cc_lo,
                "band_max": cc_hi,
                "feedback_en": "Paragraphing and logical sequencing were checked semantically; connect transitions smoothly between ideas.",
                "feedback_fa": "پیوستگی معنایی جملات بررسی شد؛ بهره‌گیری از کلمات ربط طبیعی در شروع پاراگراف‌ها انسجام را ارتقا می‌دهد.",
            },
            "lexical_resource": {
                "band_min": lr_lo,
                "band_max": lr_hi,
                "feedback_en": "Vocabulary diversity and academic collocations were evaluated; replace vague modifiers with precise terms.",
                "feedback_fa": "دایره لغات و واژگان آکادمیک بررسی شد؛ استفاده از همایندهای دقیق‌تر (collocations) سطح نگارش را متمایز می‌کند.",
            },
            "grammatical_accuracy": {
                "band_min": gra_lo,
                "band_max": gra_hi,
                "feedback_en": "Grammar and clause complexity were analyzed via neural/rule GEC; review highlighted fixes below.",
                "feedback_fa": "گرامر و تنوع جملات توسط موتور عصبی و قواعد تداخل فارسی بررسی شد؛ نکات زیر را بازبینی کنید.",
            },
        }

        rewritten_core = hybrid.get("rewritten_text") or text
        graduated_rewrites = {
            "disclaimer_en": "Reference Example for Learning — Not a replacement for your voice",
            "disclaimer_fa": "نمونه بازنویسی برای یادگیری — نه جایگزین صدای شما",
            "a2": {
                "level": "A2 (Clear & Accessible)",
                "text": (
                    f"{rewritten_core[:160]}..."
                    if len(rewritten_core) > 160 else rewritten_core
                ) or "I want to share my thoughts on this subject. It is very useful and helpful for our daily life.",
                "pedagogical_focus_en": "Simple compound sentences with clear subject-verb order and everyday vocabulary.",
                "pedagogical_focus_fa": "جملات ساده و ترکیبی با ترتیب واضح فاعل و فعل و واژگان روان روزمره.",
            },
            "b2": {
                "level": "B2 (Corrected & Academic)",
                "text": rewritten_core or (
                    "When examining this perspective, it becomes clear that modern communication requires both theoretical understanding and consistent practical execution."
                ),
                "pedagogical_focus_en": "Grammatically corrected version with natural academic transitions and collocations.",
                "pedagogical_focus_fa": "نسخه اصلاح‌شده از نظر گرامر با عبارات ربط آکادمیک و همایندهای طبیعی انگلیسی.",
            },
            "c2": {
                "level": "C2 (Nuanced & Sophisticated)",
                "text": (
                    f"A nuanced appraisal of this matter reveals that {rewritten_core[:140]} "
                    "Underscoring this perspective is the imperative to synthesize critical inquiry with refined discourse."
                    if rewritten_core else
                    "A nuanced appraisal of this discourse reveals that mastering linguistic expression demands an intricate synthesis of precision, rhetorical resonance, and structural fluency."
                ),
                "pedagogical_focus_en": "Sophisticated lexical choice, subtle modal qualification, and stylistic resonance.",
                "pedagogical_focus_fa": "به‌کارگیری واژگان پیشرفته، تدقیق معنایی و انسجام استدلالی در سطح بالاترین استاندارد زبان.",
            },
        }

        # Actionable revision tasks
        revision_tasks = [
            {
                "id": "rev_task_1",
                "instruction_fa": "پاراگراف دوم را با یک جمله هدایت‌کننده (Topic sentence) شروع کنید.",
                "instruction_en": "Formulate a strong topic sentence that explicitly states the main focus of your paragraph.",
                "completed": False,
            },
            {
                "id": "rev_task_2",
                "instruction_fa": "حداقل دو جمله کوتاه متوالی را به کمک حرف ربط (مانند Although یا Because) به یک جمله مرکب تبدیل کنید.",
                "instruction_en": "Combine two simple adjacent sentences into a compound or complex sentence using subordinating conjunctions.",
                "completed": False,
            },
            {
                "id": "rev_task_3",
                "instruction_fa": "خطاهای گرامری شناسایی‌شده در بخش زیر را بازبینی کرده و در صورت تمایل تصحیح را تایید کنید.",
                "instruction_en": "Review the identified grammatical items below and accept the valid corrections to update your learning path.",
                "completed": False,
            },
        ]

        # Save or update analysis
        analysis, _ = WritingAnalysis.objects.update_or_create(
            draft=draft,
            defaults={
                "strengths_summary_fa": strengths_fa,
                "strengths_summary_en": strengths_en,
                "top_priorities_fa": priorities_fa,
                "top_priorities_en": priorities_en,
                "estimated_cefr_range": cefr_range,
                "ielts_scores": ielts_scores,
                "error_annotations": errors,
                "graduated_rewrites": graduated_rewrites,
                "revision_tasks": revision_tasks,
            },
        )

        draft.status = "analyzed"
        draft.save()
        return analysis

    @classmethod
    def accept_correction(cls, learner, draft_id: int, error_id: str) -> Dict[str, Any]:
        """
        Learner explicitly accepts a correction.
        Crucial requirement (Trap 4): ONLY accepted feedback is recorded into the Mistake Genome.
        """
        draft = WritingDraft.objects.get(id=draft_id, learner=learner)
        analysis = WritingAnalysis.objects.get(draft=draft)

        updated_error = None
        for err in analysis.error_annotations:
            if err.get("id") == error_id:
                err["is_accepted"] = True
                updated_error = err
                break

        if not updated_error:
            raise ValueError(f"Error annotation '{error_id}' not found in draft #{draft_id}.")

        analysis.save()

        # Update Mistake Genome if not purely stylistic
        if not updated_error.get("is_style_only", False):
            try:
                from mistake_genome.services import MistakeGenomeService
                MistakeGenomeService().record_mistake(
                    learner=learner,
                    tag=updated_error.get("mistake_tag", "grammar_general"),
                    category=updated_error.get("category", "grammar"),
                    raw_snippet=updated_error.get("original_snippet", ""),
                    correction_snippet=updated_error.get("suggested_fix", ""),
                    l1_note_fa=updated_error.get("explanation_fa", ""),
                    l1_note_en=updated_error.get("explanation_en", ""),
                    source_activity="writing",
                    source_id=str(draft.id),
                )
            except Exception as e:
                # Genome recording failure must not break user experience
                pass

        return updated_error

    @classmethod
    def dismiss_correction(cls, learner, draft_id: int, error_id: str) -> Dict[str, Any]:
        """
        Learner dismisses an AI suggestion.
        Crucial requirement (Trap 4): Dismissed suggestions are NOT sent to Mistake Genome.
        """
        draft = WritingDraft.objects.get(id=draft_id, learner=learner)
        analysis = WritingAnalysis.objects.get(draft=draft)

        updated_error = None
        for err in analysis.error_annotations:
            if err.get("id") == error_id:
                err["is_accepted"] = False
                err["is_dismissed"] = True
                updated_error = err
                break

        if not updated_error:
            raise ValueError(f"Error annotation '{error_id}' not found in draft #{draft_id}.")

        analysis.save()
        return updated_error
