"""Offline API smoke test using the local listening review directory, no learner data."""
import argparse
import io
import json
import os
from pathlib import Path
import sys
import time
import wave


def main(directory):
    sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "apps/api"))
    os.environ.update(DJANGO_SETTINGS_MODULE="endoora_api.settings.test", ENDOORA_TEST_DATABASE="sqlite",
                      ENDOORA_USE_REDIS="false", HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1",
                      OMP_NUM_THREADS="2", ENDOORA_EVAL_DISABLE_NEURAL="0")
    import django
    django.setup()
    from django.conf import settings
    from django.core.files.uploadedfile import SimpleUploadedFile
    from faster_whisper.audio import decode_audio
    from rest_framework.test import APIClient
    from accounts.models import User
    from ielts.scoring import round_to_ielts_half_band

    settings.ALLOWED_HOSTS = ["testserver"]
    client = APIClient()
    client.force_authenticate(User(pk=1, email="speech@fixture.invalid"))

    def submit(route, data, fmt="json", expected=200):
        response = client.post(f"/api/ielts/{route}/?background=1", data, format=fmt)
        assert response.status_code == 202, response.status_code
        job = response.data["job"]
        for _ in range(300):
            response = client.get(f"/api/ielts/skill-feedback/{job}/")
            if response.status_code != 202:
                break
            time.sleep(2)
        assert response.status_code == expected, (route, response.status_code, response.data.get("detail"))
        return response.data

    texts, tokens = [], []
    for part, (stem, start, end) in enumerate([("14-1-1", 5, 10), ("14-1-1", 29, 39), ("14-1-4", 15, 23)], 1):
        rows = json.loads((directory / f"full/{stem}.json").read_text(encoding="utf-8"))[start:end]
        text = " ".join(row[2] for row in rows)
        samples = decode_audio(str(directory / f"source/{stem}.mp3"), 16000)
        clip = samples[int(rows[0][0]*16000):int(rows[-1][1]*16000)]
        stream = io.BytesIO()
        with wave.open(stream, "wb") as target:
            target.setparams((1, 2, 16000, 0, "NONE", "NONE"))
            target.writeframes((clip * 32767).astype("<i2").tobytes())
        result = submit("skill-pronunciation", dict(audio=SimpleUploadedFile("clip.wav", stream.getvalue()),
                                                  transcript=text, part=part), "multipart")
        assert "audio" not in result and result["phones"] >= 20 and result["matched"] >= 68
        assert 1 <= len(result["coverage"]) <= 3 and 0 <= result["score"] <= 100
        assert result["prosody"]["pitch_span"] is not None and result["prosody"]["words_per_run"] > 0
        texts.append(text)
        tokens.append(result["token"])
        print("Recording", part, result["matched"], "% matched,", result["phones"], "phones", flush=True)

    # These are reference recordings, not an IELTS performance or a calibration set.
    speaking = dict(skill="speaking", texts=texts, evidence=tokens, durations=[0]*3, prompts=[
        "What instructions do candidates receive about listening to recordings and checking answers?",
        "Describe reporting a theft and the personal details someone might be asked to give.",
        "Why can ocean waves be difficult to use for generating electricity?",
    ])
    report = submit("skill-feedback", speaking)
    assert not report["limited_checks"], report["limited_checks"]
    assert set(report["criteria"]) == {"lr", "gra", "fc", "pr"}
    assert report["band"] == float(round_to_ielts_half_band(sum(report["criteria"].values()) / 4))
    assert all(part["duration_seconds"] > 0 for part in report["parts"])
    assert all(part["prosody"]["pitch_span"] is not None for part in report["parts"])
    copied = submit("skill-feedback", {**speaking, "prompts": texts})
    assert copied["band"] is None and copied["withheld"] == "shared_speech"
    submit("skill-pronunciation", dict(audio=SimpleUploadedFile("clip.wav", stream.getvalue()),
                                      transcript=texts[0], part=3), "multipart", expected=422)
    print("Combined scoring, copied prompt and transcript mismatch checks passed.", flush=True)

    writing = dict(skill="writing", general=True, durations=[1200, 2400], prompts=[
        "Write to the library manager about changes to opening hours and suggest a solution.",
        "Should local governments invest in public transport instead of widening roads?"], texts=[
        """Dear Library Manager,

I am writing about the new opening hours at the library on West Street. Until last month I could
collect books after work on Thursday evenings. The doors now close at five every weekday, which
means that I can only visit on Saturdays.

My daughter attends a reading group at the library and needs a different book each week. Last
Saturday the queue was so long that we missed the beginning of her class. Several other families
were in the same position, including two who had travelled from nearby villages by bus.

Could you consider opening an hour later on Thursday mornings and keeping the building open
until six that evening? This would give working parents time to collect their books without
increasing the total number of hours staff have to work. I would be happy to help survey the
other parents if that would be useful.

Yours faithfully,
Jordan Lee""",
        """In many towns a short journey to work can take an hour during the morning rush.
I think councils should usually spend their transport budgets on frequent buses and reliable
trains because these services give residents more choices and use limited space efficiently.

The main advantage of improving public transport is that it benefits people who cannot drive.
For example, a student living outside the city may have to turn down an evening job if the last
bus home leaves at six. Extending the service by a few hours would allow that student to earn
money while studying. A wider road would do little to solve this particular problem.

Space is another consideration. A single bus can carry dozens of passengers who might otherwise
drive separate cars into the centre. If the council reserves a lane for buses and gives them
priority at busy crossings, commuters can predict how long their journeys will take. That makes
it easier for families to manage school and work schedules without buying a second car.

Of course, some roads need attention. An unsafe junction near a hospital might require an extra
lane so that ambulances can reach the entrance quickly. Such projects deserve funding when
there is clear evidence of a local safety problem. They should be assessed individually before
the council decides how much of its annual budget to commit.

Overall, I would give priority to regular services that connect homes with jobs and schools.
Targeted road improvements can complement that investment where the existing layout puts
travellers at risk."""])
    report = submit("skill-feedback", writing)
    assert not report["limited_checks"], report["limited_checks"]
    assert report["band"] is not None, report["advice"]
    for task in report["parts"]:
        assert task["metadata"]["semantic"]["prompt_relevance"] is not None
        assert 0 < task["band"] <= 9
    print("Writing semantic analysis and combined scoring passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path)
    main(parser.parse_args().directory)
