from __future__ import annotations

import csv
import io
import math
import wave

import pytest
from streamlit.testing.v1 import AppTest

from app import make_csv
from music_engine import (
    ACTIVITY_PRESETS,
    MAJOR_PROFILE,
    AudioAnalysisError,
    analyze_audio,
    build_playlist,
    build_preference_profile,
    preference_fit_score,
    estimate_key,
    key_compatibility,
    score_track,
)


def make_track(
    track_id: str,
    *,
    bpm: float = 110,
    energy: float = 0.5,
    brightness: float = 0.5,
    key: str = "C major",
) -> dict[str, object]:
    return {
        "id": track_id,
        "name": track_id,
        "tempo_bpm": bpm,
        "energy": energy,
        "brightness": brightness,
        "key": key,
    }


def make_sine_wav(seconds: float = 3.0, sample_rate: int = 22_050) -> bytes:
    """Create a tiny mono WAV fixture without external audio files."""
    samples = bytearray()
    for index in range(int(seconds * sample_rate)):
        amplitude = int(12_000 * math.sin(2 * math.pi * 440 * index / sample_rate))
        samples.extend(amplitude.to_bytes(2, byteorder="little", signed=True))
    output = io.BytesIO()
    with wave.open(output, "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(samples)
    return output.getvalue()


def test_activity_presets_have_documented_targets() -> None:
    assert set(ACTIVITY_PRESETS) == {"Focus", "Workout", "Chill", "Balanced"}
    assert all(0 <= float(preset["energy"]) <= 1 for preset in ACTIVITY_PRESETS.values())


def test_estimate_key_identifies_a_c_major_template() -> None:
    key, confidence = estimate_key(MAJOR_PROFILE)
    assert key == "C major"
    assert 0.5 <= confidence <= 1.0


def test_estimate_key_rejects_invalid_chroma_profiles() -> None:
    with pytest.raises(ValueError, match="12 values"):
        estimate_key([0.1, 0.2])
    with pytest.raises(ValueError, match="finite"):
        estimate_key([float("inf")] + [0.0] * 11)


def test_key_compatibility_rewards_same_and_relative_keys() -> None:
    assert key_compatibility("C major", "C major") == 1.0
    assert key_compatibility("C major", "A minor") == 0.85
    assert key_compatibility("C major", "C minor") == 0.65
    assert key_compatibility("C major", "G major") == 0.75
    assert key_compatibility("C major", "C# major") == 0.25
    assert key_compatibility("C major", "F# minor") < 0.5
    assert key_compatibility(None, "C major") == 0.5


def test_score_track_prefers_target_energy_and_tempo() -> None:
    workout_target = make_track("target", bpm=138, energy=0.78, brightness=0.62)
    slow_track = make_track("slow", bpm=70, energy=0.12, brightness=0.2)
    assert score_track(workout_target, "Workout") > score_track(slow_track, "Workout")


def test_score_track_rejects_unknown_activity() -> None:
    with pytest.raises(ValueError, match="Unknown activity"):
        score_track(make_track("x"), "Party")


def test_build_playlist_selects_unique_tracks_and_respects_limit() -> None:
    tracks = [
        make_track("focus-a", bpm=94, energy=0.25, key="C major"),
        make_track("focus-b", bpm=98, energy=0.29, key="G major"),
        make_track("workout", bpm=160, energy=0.95, key="F# minor"),
        make_track("focus-a", bpm=94, energy=0.25, key="C major"),
    ]
    playlist = build_playlist(tracks, "Focus", limit=2)
    assert len(playlist) == 2
    assert len({track["id"] for track in playlist}) == 2
    assert all("match_score" in track for track in playlist)
    assert {track["id"] for track in playlist} == {"focus-a", "focus-b"}
    assert playlist == build_playlist(tracks, "Focus", limit=2)


def test_build_playlist_handles_empty_and_single_track() -> None:
    assert build_playlist([], "Focus") == []
    only = make_track("only")
    assert build_playlist([only], "Focus") == [
        {**only, "id": "only", "match_score": score_track(only, "Focus"),
         "activity_score": score_track(only, "Focus"), "taste_score": None}
    ]


def test_build_playlist_rejects_invalid_options() -> None:
    with pytest.raises(ValueError, match="at least 1"):
        build_playlist([make_track("x")], "Focus", limit=0)
    with pytest.raises(ValueError, match="Unknown activity"):
        build_playlist([make_track("x")], "Unknown")


def test_analyze_audio_rejects_empty_or_oversized_uploads() -> None:
    with pytest.raises(AudioAnalysisError, match="empty"):
        analyze_audio(b"", "empty.wav")
    with pytest.raises(AudioAnalysisError, match="30 MB"):
        analyze_audio(b"x" * (30 * 1024 * 1024 + 1), "large.wav")


def test_analyze_audio_extracts_finite_features_from_wav() -> None:
    result = analyze_audio(make_sine_wav(), "test-tone.wav")
    assert result["name"] == "test-tone.wav"
    assert result["analyzed_seconds"] == 3.0
    assert math.isfinite(result["tempo_bpm"])
    assert 0.0 <= result["energy"] <= 1.0
    assert 0.0 <= result["brightness"] <= 1.0
    assert result["key"].endswith(("major", "minor"))


def test_csv_export_neutralizes_spreadsheet_formula_names() -> None:
    playlist = [
        {
            "name": "=2+2",
            "tempo_bpm": 120,
            "key": "C major",
            "energy": 0.4,
            "match_score": 92.0,
        }
    ]
    rows = list(csv.reader(io.StringIO(make_csv(playlist).decode("utf-8-sig"))))
    assert rows[1][1] == "'=2+2"


def test_streamlit_app_renders_without_uploaded_tracks() -> None:
    app_test = AppTest.from_file("app.py", default_timeout=20).run()
    assert not app_test.exception


def test_preference_profile_uses_explicit_likes_and_dislikes() -> None:
    liked = make_track("liked", bpm=130, energy=0.8, brightness=0.7)
    disliked = make_track("disliked", bpm=70, energy=0.1, brightness=0.2)
    profile = build_preference_profile([liked, disliked], {"liked": 5, "disliked": 1})
    assert profile is not None
    assert profile["tempo_bpm"] == pytest.approx(130)
    assert profile["energy"] == pytest.approx(0.8)
    assert len(profile["disliked_profiles"]) == 1
    assert build_preference_profile([liked], {"liked": 3}) is None


def test_preference_fit_rewards_similar_tracks() -> None:
    profile = {"tempo_bpm": 125.0, "energy": 0.75, "brightness": 0.7}
    close = make_track("close", bpm=124, energy=0.74, brightness=0.68)
    far = make_track("far", bpm=65, energy=0.1, brightness=0.1)
    assert preference_fit_score(close, profile) > preference_fit_score(far, profile)\n    with_dislike = {**profile, "disliked_profiles": [dict(tempo_bpm=124, energy=0.74, brightness=0.68)]}\n    assert preference_fit_score(close, with_dislike) < preference_fit_score(close, profile)


def test_personalized_playlist_blends_activity_and_taste() -> None:
    tracks = [
        make_track("a", bpm=138, energy=0.78, brightness=0.62),
        make_track("b", bpm=125, energy=0.75, brightness=0.7),
    ]
    profile = {"tempo_bpm": 125.0, "energy": 0.75, "brightness": 0.7}
    playlist = build_playlist(tracks, "Workout", 2, preferences=profile)
    assert all(track["taste_score"] is not None for track in playlist)
    for track in playlist:
        assert track["match_score"] == round(
            track["activity_score"] * 0.65 + track["taste_score"] * 0.35, 1
        )
