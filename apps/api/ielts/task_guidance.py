"""Evidence for practice coaching. Keep uncertain fact checks out of the mark."""
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import re


@lru_cache(maxsize=1)
def references():
    data = json.loads(Path(__file__).with_name("task1_checks.json").read_text(encoding="utf-8"))
    return {entry["prompt"]: entry for entry in data.values()}


def reference(prompt):
    return references().get(hashlib.sha256(" ".join(prompt.split()).encode()).hexdigest())


def overlap(answer, source, width=8):
    """Count each answer word once, including overlapping exact word runs."""
    tokens = re.findall(r"\w+", answer)
    a = [word.casefold() for word in tokens]
    b = re.findall(r"\w+", source.casefold())
    windows = {tuple(b[i:i+width]) for i in range(len(b)-width+1)}
    spans = []
    for i in range(len(a)-width+1):
        if tuple(a[i:i+width]) in windows:
            if spans and i < spans[-1][1]:
                spans[-1][1] = i+width
            else:
                spans.append([i, i+width])
    start, end = max(spans, key=lambda span: span[1]-span[0], default=(0, 0))
    return sum(y-x for x, y in spans), " ".join(tokens[start:min(end, start+24)])[:180]


def evidence_scores(scores, raw, words, minimum, issues, shared):
    """Constrain implausibly high estimates only with corroborating evidence."""
    adjusted = dict(scores)
    dense = issues >= 10 and 100*issues >= 6*words
    substantial = shared >= 12 and shared >= .08*words
    if dense and (substantial or words < .85*minimum):
        adjusted["tr"] = min(scores["tr"], 4.5 if substantial else 5.)
        adjusted["lr"] = min(scores["lr"], 5.)
    change = sum(adjusted[k]-scores[k] for k in ("tr", "lr"))
    if change:
        raw = min(raw, sum(adjusted[k] for k in ("tr", "lr", "gra", "cc"))/4)
    return adjusted, raw


def review_writing(text, prompt, kind, analysis, scores, raw):
    minimum = 250 if kind == "essay" else 150
    shared, excerpt = overlap(text, prompt)
    words = analysis["features"].word_count
    issues = sum(not i.is_style_only and i.category in ("grammar", "lexical") for i in analysis["issues"])
    layers = analysis.get("evaluation_engine", {}).get("layers_used", [])
    if "layer2-neural-gec-flan-t5" in layers and not any(l.startswith("layer3") for l in layers):
        scores, raw = evidence_scores(scores, raw, words, minimum, issues, shared)
    entry = reference(prompt) if kind != "essay" else None
    kind = entry["kind"] if entry else kind
    hints = []
    if shared:
        hints.append(f"{shared} واژه در عبارت‌های مشترک با صورت سؤال دیده شد. ایده را به زبان خودتان بازنویسی کنید.")
    if issues:
        hints.append(f"{issues} مورد احتمالی در دستور زبان و واژگان پیدا شد. ابتدا موارد تکراری را بررسی کنید.")
    if kind == "chart":
        years = set(map(int, re.findall(r"\b(?:18|19|20)\d{2}\b", prompt)))
        if len(years) >= 2:
            outside = sorted({y for y in re.findall(r"\b(?:18|19|20)\d{2}\b", text)
                              if not min(years) <= int(y) <= max(years)})
            if outside:
                hints.append("این اعداد خارج از بازهٔ سال‌های سؤال‌اند. اگر سال هستند بررسی کنید " + "، ".join(outside))
        if not re.search(r"\d", text):
            hints.append("برای مقایسهٔ روندها از نمودار عدد و واحد بیاورید.")
    if kind == "letter" and not re.search(r"^\s*(dear|hello|hi|to)\b", text, re.I):
        hints.append("آغاز نامه و لحن آن را با مخاطب تطبیق دهید.")
    weakest = min(("tr", "cc", "lr", "gra"), key=scores.get)
    hints.append({
        "tr": {"essay": "موضع خود را روشن کنید و برای هر دلیل یک مثال بیاورید.",
               "letter": "برای هر یک از سه خواستهٔ نامه یک جزئیات مشخص اضافه کنید.",
               "process": "ترتیب مراحل و تبدیل ماده یا انرژی را از ابتدا تا انتها دنبال کنید.",
               "map": "تغییرات اصلی را با موقعیت مکانی و زمان درست توضیح دهید."}.get(
                   kind, "یک نمای کلی بنویسید و دو روند مهم را با عدد مقایسه کنید."),
        "cc": "برای هر بند یک ایدهٔ اصلی انتخاب کنید و جملهٔ بعدی را به همان ایده پیوند دهید.",
        "lr": "یک واژهٔ کلی یا تکراری را با ترکیب دقیق‌تری متناسب با موضوع جایگزین کنید.",
        "gra": "در جمله‌های بلند، نهاد هر فعل را مشخص کنید و زمان و تطابق آن‌ها را بررسی کنید.",
    }[weakest])
    return scores, raw, {"kind": kind, "shared": shared, "excerpt": excerpt, "hints": hints,
                         "check": entry["check"] if entry else ""}
