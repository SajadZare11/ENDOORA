"""Descriptive audio cues only. No target accent or score conversion."""
import math


def describe(samples, timed, rate=16000):
    import numpy as np

    # Whisper timestamps may be NumPy scalars. Signed evidence uses JSON.
    intervals = [(word, max(0., float(start)), min(len(samples)/rate, float(end))) for word, start, end in timed
                 if math.isfinite(start) and math.isfinite(end) and 0 <= start < end <= len(samples)/rate+.1]
    gaps = [max(0., b[1]-a[2]) for a, b in zip(intervals, intervals[1:])]
    runs = 1 + sum(g >= .6 for g in gaps)
    result = {"long_gaps": sum(g >= 1.2 for g in gaps),
              "words_per_run": round(len(intervals)/runs, 1),
              "pitch_span": None, "emphasis": None}
    # Sample at most 600 short windows. Use the first strong local correlation
    # peak to limit octave errors, rejecting quiet and aperiodic frames.
    size = int(rate*.04)
    if len(samples) < size:
        return result
    frames = np.lib.stride_tricks.sliding_window_view(samples, size)[::size//2]
    selected = frames[np.linspace(0, len(frames)-1, min(600, len(frames)), dtype=int)]
    centered = selected - selected.mean(axis=1, keepdims=True)
    power = np.mean(centered**2, axis=1)
    pitches = []
    floor = max(.003**2, np.quantile(power, .95)*.01)
    low, high = rate//400, rate//70
    for frame in centered[power > floor]:
        corr = np.correlate(frame, frame, "full")[size-1:]
        peaks = np.flatnonzero((corr[low:high] > corr[low-1:high-1]) &
                               (corr[low:high] >= corr[low+1:high+1])) + low
        if peaks.size:
            best = peaks[np.argmax(corr[peaks])]
            if corr[best] > .5*corr[0]:
                pitches.append(rate/best)
    if len(pitches) >= 15:
        lo, hi = np.quantile(pitches, [.1, .9])
        result["pitch_span"] = round(12*math.log2(hi/lo), 1)
    # Highlight a word for replay. Signal energy alone cannot establish stress.
    levels = []
    for word, start, end in intervals:
        if .09 <= end-start <= 1.5:
            chunk = samples[int(rate*start):int(rate*end)]
            levels.append((float(np.mean(chunk**2)), word, start))
    if len(levels) >= 5 and len(pitches) >= 15:
        peak, word, at = max(levels)
        median = float(np.median([v[0] for v in levels]))
        if median > .003**2 and peak >= 2*median:
            result["emphasis"] = {"word": word[:48], "at": round(at, 1),
                                  "db": round(10*math.log10(peak/median), 1)}
    return result
