"""Streamlit interface for MATSONG AI DJ."""
from __future__ import annotations

import csv
import hashlib
import io
from typing import Any

import streamlit as st

from music_engine import (ACTIVITY_PRESETS, AudioAnalysisError, analyze_audio, build_playlist, build_preference_profile)

MAX_UPLOAD_BYTES = 30 * 1024 * 1024
MAX_LIBRARY_BYTES = 200 * 1024 * 1024
MAX_TRACKS = 50
AUDIO_TYPES = ["wav", "flac", "ogg", "mp3", "m4a"]
AUDIO_MIME = {
    "wav": "audio/wav",
    "flac": "audio/flac",
    "ogg": "audio/ogg",
    "mp3": "audio/mpeg",
    "m4a": "audio/mp4",
}


def make_csv(playlist: list[dict[str, Any]]) -> bytes:
    """Export playlist metadata and neutralize formula-leading track names."""
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(["position", "track", "bpm", "estimated_key", "energy", "match_score"])
    for position, track in enumerate(playlist, start=1):
        name = str(track["name"])
        if name.lstrip().startswith(("=", "+", "-", "@")):
            name = "'" + name
        writer.writerow(
            [
                position,
                name,
                track["tempo_bpm"],
                track["key"],
                track["energy"],
                track["match_score"],
            ]
        )
    return output.getvalue().encode("utf-8-sig")


def inject_styles() -> None:
    st.markdown(
        """
        <style>
        :root { color-scheme: dark; }
        .stApp { background: radial-gradient(ellipse at 12% 0%, #2a1017 0%, #111114 42%, #09090b 100%); }
        [data-testid="stHeader"] { background: transparent; }
        .block-container { max-width: 1180px; padding-top: 2.2rem; padding-bottom: 4rem; }
        .hero { border: 1px solid rgba(255,75,91,.24); border-radius: 22px; padding: 28px;
                background: linear-gradient(120deg, rgba(255,52,74,.14), rgba(255,255,255,.025));
                margin-bottom: 22px; }
        .hero-kicker { color: #ff6475; font-size: .72rem; font-weight: 800; letter-spacing: .2em; }
        .hero h1 { color: #fff; font-size: clamp(2rem, 5vw, 3.5rem); margin: .35rem 0; letter-spacing: -.05em; }
        .hero p { color: #b8b5ba; max-width: 700px; margin-bottom: 0; }
        div[data-testid="stMetric"] { background: rgba(255,255,255,.035); border: 1px solid rgba(255,255,255,.07);
                                     padding: 14px; border-radius: 15px; }
        div.stButton > button[kind="primary"] { background: #e9364f; border: 0; }
        </style>
        """,
        unsafe_allow_html=True,
    )


def main() -> None:
    st.set_page_config(
        page_title="MATSONG AI DJ",
        page_icon="🎧",
        layout="wide",
        initial_sidebar_state="expanded",
    )
    inject_styles()

    if "matdj_tracks" not in st.session_state:
        st.session_state["matdj_tracks"] = {}
    st.session_state.setdefault("matdj_ratings", {})
    if "matdj_upload_version" not in st.session_state:
        st.session_state["matdj_upload_version"] = 0

    st.markdown(
        """
        <section class="hero">
          <div class="hero-kicker">MAT-STUDIO / AUDIO INTELLIGENCE</div>
          <h1>MATSONG <span style="color:#ff5269">AI DJ</span></h1>
          <p>Your personal music analyst. Read the rhythm, energy and key of your tracks,
          then build a listening order for the moment you're in.</p>
        </section>
        """,
        unsafe_allow_html=True,
    )

    with st.sidebar:
        st.markdown("### 🎚️ DJ settings")
        activity = st.selectbox("Listening mode", list(ACTIVITY_PRESETS))
        st.caption(str(ACTIVITY_PRESETS[activity]["description"]))
        playlist_limit = st.slider("Tracks in mix", min_value=1, max_value=30, value=12)
        st.divider()
        st.caption("Uploads stay in this app session; no external AI service is used.")
        if st.button("Clear analyzed library", use_container_width=True):
            st.session_state["matdj_tracks"] = {}
            st.session_state["matdj_ratings"] = {}
            st.session_state.pop("matdj_playlist", None)
            st.session_state.pop("matdj_playlist_config", None)
            st.session_state["matdj_upload_version"] += 1
            st.rerun()

    upload_key = f"music_upload_{st.session_state['matdj_upload_version']}"
    uploaded_files = st.file_uploader(
        "Add music to your DJ library",
        type=AUDIO_TYPES,
        accept_multiple_files=True,
        max_upload_size=30,
        key=upload_key,
        help="WAV, FLAC and OGG have the broadest compatibility. MP3/M4A decoding depends on system codecs.",
    )

    if uploaded_files:
        current_bytes = sum(
            len(track["audio_bytes"]) for track in st.session_state["matdj_tracks"].values()
        )
        for uploaded in uploaded_files:
            audio_bytes = uploaded.getvalue()
            if len(audio_bytes) > MAX_UPLOAD_BYTES:
                st.warning("A file was skipped because it exceeds the 30 MB per-file limit.")
                st.text(uploaded.name)
                continue
            track_id = hashlib.sha256(audio_bytes).hexdigest()
            if track_id in st.session_state["matdj_tracks"]:
                continue
            if len(st.session_state["matdj_tracks"]) >= MAX_TRACKS:
                st.warning(f"The library is limited to {MAX_TRACKS} tracks.")
                break
            if current_bytes + len(audio_bytes) > MAX_LIBRARY_BYTES:
                st.warning("The session library has reached its 200 MB storage limit.")
                break
            try:
                with st.spinner("Analyzing uploaded audio…"):
                    features = analyze_audio(audio_bytes, uploaded.name)
                st.session_state["matdj_tracks"][track_id] = {
                    **features,
                    "id": track_id,
                    "audio_bytes": audio_bytes,
                    "mime": AUDIO_MIME.get(
                        uploaded.name.rsplit(".", 1)[-1].lower(), "audio/mpeg"
                    ),
                }
                current_bytes += len(audio_bytes)
                st.session_state.pop("matdj_playlist", None)
                st.session_state.pop("matdj_playlist_config", None)
            except AudioAnalysisError as exc:
                st.warning("An audio file could not be analyzed.")
                st.text(f"{uploaded.name}: {exc}")
            except Exception as exc:
                st.error("An unexpected analysis error occurred.")
                st.text(f"{uploaded.name}: {type(exc).__name__}.")

    tracks = list(st.session_state["matdj_tracks"].values())
    ratings = st.session_state["matdj_ratings"]
    profile = build_preference_profile(tracks, ratings)
    rated_count = sum(value in {1, 2, 4, 5} for value in ratings.values())
    library_tab, mix_tab, guide_tab = st.tabs(
        ["🎵 Library & taste", "⚡ Build a mix", "ⓘ How it works"]
    )

    with library_tab:
        st.subheader("Your analyzed tracks")
        if not tracks:
            st.info("Upload a few audio files to start building your library.")
        else:
            metric_columns = st.columns(3)
            metric_columns[0].metric("Tracks analyzed", len(tracks))
            average_bpm = sum(track["tempo_bpm"] for track in tracks) / len(tracks)
            average_energy = sum(track["energy"] for track in tracks) / len(tracks)
            metric_columns[1].metric("Average BPM", f"{average_bpm:.0f}")
            metric_columns[2].metric("Average energy", f"{average_energy:.2f}")
            st.markdown("#### Teach your DJ")
            st.caption("Rate tracks: 1–2 = not your style · 3 = neutral · 4–5 = like.")
            for track in tracks:
                previous_rating = int(ratings.get(track["id"], 3))
                selected_rating = st.select_slider(
                    track["name"], options=[1, 2, 3, 4, 5],
                    value=previous_rating, key=f"taste_{track['id']}",
                )
                if selected_rating != previous_rating:
                    ratings[track["id"]] = selected_rating
                    st.session_state.pop("matdj_playlist", None)
                    st.session_state.pop("matdj_playlist_config", None)
            profile = build_preference_profile(tracks, ratings)
            rated_count = sum(value in {1, 2, 4, 5} for value in ratings.values())
            if profile:
                st.success(f"Personal taste profile active · {rated_count} rated tracks. Session-only.")
            else:
                st.info("Rate a few tracks to start personalizing recommendations.")
            rows = [
                {
                    "Track": track["name"],
                    "BPM": track["tempo_bpm"],
                    "Estimated key": track["key"],
                    "Energy": track["energy_label"],
                    "Brightness": track["brightness"],
                    "Analyzed (sec)": track["analyzed_seconds"],
                }
                for track in tracks
            ]
            st.dataframe(rows, hide_index=True, width="stretch")
            with st.expander("Preview uploaded audio"):
                for track in tracks:
                    st.text(track["name"])
                    st.audio(
                        track["audio_bytes"],
                        format=track["mime"],
                        alt=f"Audio preview: {track['name']}",
                    )

    with mix_tab:
        st.subheader(f"Build your {activity.lower()} mix")
        st.write(str(ACTIVITY_PRESETS[activity]["description"]))
        if profile:
            st.caption("Personalized score: 65% activity fit + 35% taste similarity.")
        if len(tracks) < 2:
            st.info("Add at least two tracks to create a mix.")
        else:
            current_config = (
                activity,
                playlist_limit,
                tuple(sorted(track["id"] for track in tracks)),
                tuple(sorted(ratings.items())),
            )
            if st.button("Generate my mix", type="primary", use_container_width=True):
                st.session_state["matdj_playlist"] = build_playlist(
                    tracks, activity, playlist_limit, preferences=profile
                )
                st.session_state["matdj_playlist_config"] = current_config

            playlist = st.session_state.get("matdj_playlist", [])
            saved_config = st.session_state.get("matdj_playlist_config")
            if playlist and saved_config == current_config:
                st.success(f"Created a {len(playlist)}-track listening order.")
                for position, track in enumerate(playlist, start=1):
                    with st.container(border=True):
                        left, right = st.columns([5, 1])
                        left.text(f"{position:02d} · {track['name']}")
                        left.caption(
                            f"{track['tempo_bpm']} BPM · {track['key']} · "
                            f"Energy {track['energy']:.2f}"
                        )
                        right.metric("Fit", f"{track['match_score']:.0f}/100")
                        st.audio(
                            track["audio_bytes"],
                            format=track["mime"],
                            alt=f"Playlist preview: {track['name']}",
                        )
                st.download_button(
                    "Download playlist report (CSV)",
                    data=make_csv(playlist),
                    file_name="matsong-ai-dj-playlist.csv",
                    mime="text/csv",
                    use_container_width=True,
                )
                st.caption(
                    "Fit scores and track order are transparent heuristics, not a trained AI model "
                    "or a guarantee of a seamless DJ transition."
                )
            elif playlist:
                st.info("Your library or mix settings changed. Generate a new mix to update it.")

    with guide_tab:
        st.subheader("What the engine measures")
        st.markdown(
            """
            - **Tempo (BPM):** an estimated beat rate from the analyzed audio sample.
            - **Energy:** a normalized RMS loudness proxy; it is not Spotify's proprietary energy score.
            - **Brightness:** a normalized spectral-centroid proxy for the distribution of high-frequency content.
            - **Key:** a chroma-template estimate. The confidence index is relative, not a probability.
            - **Mix order:** a lightweight heuristic that considers target fit, tempo distance, energy distance,
              and approximate key compatibility.
            """
        )
        st.warning(
            "This first release analyzes up to 90 seconds per file. It does not stream music, "
            "crossfade tracks, beatmatch live, or infer emotions reliably. No audio is sent to an external AI service."
        )


if __name__ == "__main__":
    main()
