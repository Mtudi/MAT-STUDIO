"""Audio feature extraction and transparent playlist recommendations for MATSONG AI DJ."""
from __future__ import annotations

import io
from collections.abc import Sequence
from functools import partial
from typing import Any

KEY_NAMES = ("C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B")
MAJOR_PROFILE = (6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88)
MINOR_PROFILE = (6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17)

ACTIVITY_PRESETS: dict[str, dict[str, float | str]] = {
    "Focus": {
        "energy": 0.28,
        "bpm": 96.0,
        "brightness": 0.38,
        "description": "Steady, lower-energy tracks for focused work.",
    },
    "Workout": {
        "energy": 0.78,
        "bpm": 138.0,
        "brightness": 0.62,
        "description": "Higher-energy tracks with a faster pulse.",
    },
    "Chill": {
        "energy": 0.20,
        "bpm": 82.0,
        "brightness": 0.32,
        "description": "Calmer tracks with a gentler pace.",
    },
    "Balanced": {
        "energy": 0.50,
        "bpm": 112.0,
        "brightness": 0.48,
        "description": "A middle ground for everyday listening.",
    },
}


class AudioAnalysisError(ValueError):
    """Raised when an audio file cannot be analyzed safely."""


def _correlation(left: Sequence[float], right: Sequence[float]) -> float:
    """Return a finite Pearson-like correlation without requiring scipy."""
    left_mean = sum(left) / len(left)
    right_mean = sum(right) / len(right)
    left_centered = [value - left_mean for value in left]
    right_centered = [value - right_mean for value in right]
    numerator = sum(
        a * b for a, b in zip(left_centered, right_centered, strict=True)
    )
    left_norm = sum(value * value for value in left_centered) ** 0.5
    right_norm = sum(value * value for value in right_centered) ** 0.5
    if left_norm == 0 or right_norm == 0:
        return 0.0
    return numerator / (left_norm * right_norm)


def estimate_key(chroma: Sequence[float]) -> tuple[str, float]:
    """Estimate a musical key from a 12-bin chroma profile.

    The returned confidence is a relative template-fit score, not a calibrated
    probability. Real-world key detection can be ambiguous for short/noisy clips.
    """
    if len(chroma) != 12:
        raise ValueError("A chroma profile must contain exactly 12 values.")
    values = [float(value) for value in chroma]
    if not all(value >= 0 and value < float("inf") for value in values):
        raise ValueError("Chroma values must be finite and non-negative.")

    candidates: list[tuple[float, str]] = []
    for root, name in enumerate(KEY_NAMES):
        rotated = values[root:] + values[:root] if root else values
        candidates.append((_correlation(rotated, MAJOR_PROFILE), f"{name} major"))
        candidates.append((_correlation(rotated, MINOR_PROFILE), f"{name} minor"))
    score, key = max(candidates, key=lambda item: item[0])
    confidence = max(0.0, min(1.0, (score + 1.0) / 2.0))
    return key, round(confidence, 3)


def _key_parts(key: str | None) -> tuple[int, str] | None:
    if not key or " " not in key:
        return None
    name, mode = key.rsplit(" ", 1)
    if name not in KEY_NAMES or mode not in {"major", "minor"}:
        return None
    return KEY_NAMES.index(name), mode


def key_compatibility(left: str | None, right: str | None) -> float:
    """Return a harmonic-compatibility heuristic, not a mixing guarantee."""
    a = _key_parts(left)
    b = _key_parts(right)
    if a is None or b is None:
        return 0.5
    if a == b:
        return 1.0

    distance = min((a[0] - b[0]) % 12, (b[0] - a[0]) % 12)
    if a[1] != b[1] and distance == 3:
        return 0.85
    if a[0] == b[0] and a[1] != b[1]:
        return 0.65
    return {1: 0.25, 2: 0.4, 3: 0.55, 4: 0.3, 5: 0.75, 6: 0.2}.get(
        distance, 0.25
    )


def _transition_cost(
    previous: dict[str, Any], candidate: dict[str, Any]
) -> float:
    tempo_gap = min(
        abs(float(previous["tempo_bpm"]) - float(candidate["tempo_bpm"])) / 60.0,
        1.0,
    )
    energy_gap = abs(float(previous["energy"]) - float(candidate["energy"]))
    key_cost = 1.0 - key_compatibility(previous.get("key"), candidate.get("key"))
    return tempo_gap * 0.45 + energy_gap * 0.35 + key_cost * 0.20


def analyze_audio(audio_bytes: bytes, filename: str) -> dict[str, Any]:
    """Analyze up to 90 seconds of an uploaded track in memory."""
    if not audio_bytes:
        raise AudioAnalysisError("The uploaded file is empty.")
    if len(audio_bytes) > 30 * 1024 * 1024:
        raise AudioAnalysisError("Each audio file must be 30 MB or smaller.")

    try:
        import librosa
        import numpy as np
    except ImportError as exc:
        raise AudioAnalysisError(
            "Audio analysis dependencies are missing. Install the project requirements first."
        ) from exc

    try:
        waveform, sample_rate = librosa.load(
            io.BytesIO(audio_bytes), sr=22_050, mono=True, duration=90.0
        )
    except Exception as exc:
        raise AudioAnalysisError(
            "This audio could not be decoded. Try WAV, FLAC, or OGG; MP3/M4A support "
            "depends on the audio decoder installed on your system."
        ) from exc

    if waveform.size < sample_rate * 2:
        raise AudioAnalysisError("Please upload an audio clip that is at least 2 seconds long.")

    rms_values = librosa.feature.rms(y=waveform)[0]
    centroid_values = librosa.feature.spectral_centroid(y=waveform, sr=sample_rate)[0]
    chroma = librosa.feature.chroma_stft(y=waveform, sr=sample_rate).mean(axis=1)
    tempo, _ = librosa.beat.beat_track(y=waveform, sr=sample_rate)

    tempo_value = float(np.asarray(tempo).reshape(-1)[0])
    rms_mean = float(np.mean(rms_values))
    centroid_mean = float(np.mean(centroid_values))
    energy = float(np.clip(rms_mean / 0.35, 0.0, 1.0))
    brightness = float(np.clip(centroid_mean / 8_000.0, 0.0, 1.0))
    key, key_confidence = estimate_key(chroma.tolist())

    if energy < 0.30:
        energy_label = "Low"
    elif energy < 0.65:
        energy_label = "Medium"
    else:
        energy_label = "High"

    return {
        "name": filename,
        "tempo_bpm": round(max(0.0, tempo_value), 1),
        "energy": round(energy, 3),
        "energy_label": energy_label,
        "brightness": round(brightness, 3),
        "spectral_centroid_hz": round(centroid_mean, 1),
        "key": key,
        "key_confidence": key_confidence,
        "analyzed_seconds": round(float(waveform.size / sample_rate), 1),
        "sample_rate": sample_rate,
    }


def score_track(track: dict[str, Any], activity: str) -> float:
    """Score track fit for an activity preset on a 0–100 heuristic scale."""
    if activity not in ACTIVITY_PRESETS:
        raise ValueError(f"Unknown activity preset: {activity}")
    target = ACTIVITY_PRESETS[activity]
    energy_cost = abs(float(track["energy"]) - float(target["energy"])) * 52.0
    tempo_cost = min(abs(float(track["tempo_bpm"]) - float(target["bpm"])) / 2.5, 40.0)
    brightness_cost = abs(float(track["brightness"]) - float(target["brightness"])) * 8.0
    return round(max(0.0, min(100.0, 100.0 - energy_cost - tempo_cost - brightness_cost)), 1)




def build_preference_profile(tracks: Sequence[dict[str, Any]], ratings: Mapping[str, int]) -> dict[str, Any] | None:
    """Build a positive taste centroid and retain dislikes as negative examples."""
    liked = [(track, float(ratings[str(track.get('id', ''))] - 3)) for track in tracks
             if ratings.get(str(track.get('id', ''))) in {4, 5}]
    disliked = [{field: float(track[field]) for field in ('tempo_bpm', 'energy', 'brightness')}
                for track in tracks if ratings.get(str(track.get('id', ''))) in {1, 2}]
    if not liked:
        return None
    total = sum(weight for _, weight in liked)
    profile: dict[str, Any] = {
        field: sum(float(track[field]) * weight for track, weight in liked) / total
        for field in ('tempo_bpm', 'energy', 'brightness')
    }
    profile['disliked_profiles'] = disliked
    return profile

def preference_fit_score(track: dict[str, Any], profile: Mapping[str, Any]) -> float:
    """Compare a track with the explicit-feedback profile; returns a heuristic 0–100."""
    tempo = max(0.0, 1.0 - abs(float(track["tempo_bpm"]) - profile["tempo_bpm"]) / 80.0)
    energy = max(0.0, 1.0 - abs(float(track["energy"]) - profile["energy"]))
    brightness = max(0.0, 1.0 - abs(float(track["brightness"]) - profile["brightness"]))
    similarity = tempo * 0.45 + energy * 0.35 + brightness * 0.20
    penalty = 0.0
    for disliked in profile.get('disliked_profiles', []):
        dt = max(0.0, 1.0 - abs(float(track['tempo_bpm']) - disliked['tempo_bpm']) / 80.0)
        de = max(0.0, 1.0 - abs(float(track['energy']) - disliked['energy']))
        db = max(0.0, 1.0 - abs(float(track['brightness']) - disliked['brightness']))
        penalty = max(penalty, (dt * 0.45 + de * 0.35 + db * 0.20) * 0.25)
    return round(100.0 * max(0.0, similarity - penalty), 1)


def build_playlist(
    tracks: Sequence[dict[str, Any]], activity: str, limit: int = 20,
    preferences: Mapping[str, float] | None = None,
) -> list[dict[str, Any]]:
    """Select tracks for an activity, then order them with smooth heuristic transitions."""
    if activity not in ACTIVITY_PRESETS:
        raise ValueError(f"Unknown activity preset: {activity}")
    if limit < 1:
        raise ValueError("Playlist limit must be at least 1.")
    if not tracks:
        return []

    ranked = []
    seen_ids: set[str] = set()
    for index, track in enumerate(tracks):
        track_id = str(track.get("id", f"track-{index}"))
        if track_id in seen_ids:
            continue
        seen_ids.add(track_id)
        activity_score = score_track(track, activity)
        taste_score = preference_fit_score(track, preferences) if preferences else None
        final_score = activity_score if taste_score is None else round(activity_score * 0.65 + taste_score * 0.35, 1)
        ranked.append({
            **track, "id": track_id, "match_score": final_score,
            "activity_score": activity_score, "taste_score": taste_score,
        })

    selected = sorted(ranked, key=lambda item: item["match_score"], reverse=True)[:limit]
    if len(selected) < 2:
        return selected

    ordered = [selected.pop(0)]
    while selected:
        previous = ordered[-1]

        next_track = min(selected, key=partial(_transition_cost, previous))
        selected.remove(next_track)
        ordered.append(next_track)

    return ordered
