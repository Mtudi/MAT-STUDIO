# MATSONG AI DJ

A local-first Python music analyst that reads audio files, extracts transparent audio features, and creates activity-based listening orders.

## What it does

- Accepts WAV, FLAC, OGG, MP3, and M4A uploads (decoder availability varies by format and operating system).
- Analyzes up to the first 90 seconds of each track.
- Estimates tempo (BPM), RMS-based energy, spectral brightness, and musical key.
- Builds Focus, Workout, Chill, and Balanced listening orders.
- Shows audio previews and exports a CSV playlist report.
- Keeps uploaded audio in memory for the current app session; it does not write tracks to a library folder or send them to an external AI service.
- Limits each file to 30 MB and each session library to 50 tracks / 200 MB.

## What it does not claim

This is a feature-based recommender, not a trained AI model. Energy and brightness are transparent signal-derived proxies, not Spotify's proprietary metrics. Key confidence is a relative template-fit index, not a calibrated probability. The ordering heuristic does not guarantee harmonic mixing, beatmatching, or seamless transitions. The app does not connect to Spotify or stream catalog music.

## Requirements

- Python 3.11, 3.12, or 3.13
- A modern browser
- WAV/FLAC/OGG are the recommended formats. MP3/M4A decoding can depend on the audio codecs available to the operating system.

## Run locally

Create and activate a virtual environment:

**Windows PowerShell**
```powershell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
python3.12 -m venv .venv
source .venv/bin/activate
```

Install dependencies and start the app:

```bash
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Open the local URL printed by Streamlit (usually http://localhost:8501).

## Quality checks

```bash
python -m ruff check .
python -m pytest
```

## Project layout

```text
matsong-ai-dj/
├── app.py
├── music_engine.py
├── requirements.txt
├── pyproject.toml
├── BUILD_SPEC.md
└── tests/
    └── test_music_engine.py
```

## Design and processing notes

- Audio is decoded in memory by librosa; the application does not construct filesystem paths from uploaded filenames.
- Analysis is bounded to a 90-second window to keep processing predictable.
- Identical audio uploads are de-duplicated by SHA-256 within the current session.
- The playlist score is a simple 0–100 heuristic based on distance from activity targets. It should be treated as a ranking aid, not an objective quality score.
- For production use, consider a persistent local database, full-track streaming analysis, stronger audio-format validation, and an explicit opt-in learning loop for user preferences.

## References

- [Python documentation](https://docs.python.org/3/)
- [librosa documentation](https://librosa.org/doc/latest/index.html)
- [librosa feature extraction](https://librosa.org/doc/latest/feature.html)
- [Streamlit file uploader](https://docs.streamlit.io/develop/api-reference/widgets/st.file_uploader)
- [Streamlit audio player](https://docs.streamlit.io/develop/api-reference/media/st.audio)
- [Essentia audio analysis examples](https://essentia.upf.edu/python_examples.html) (reviewed; not selected for this first release because its AGPLv3 licensing needs separate product-level consideration)
- [Spotify Basic Pitch](https://github.com/spotify/basic-pitch) (reviewed; useful for audio-to-MIDI transcription, not a core DJ playlist-analysis dependency)
- [TorchAudio](https://github.com/pytorch/audio) (reviewed; currently in maintenance phase, so not selected as the general feature-extraction layer)

## Status

MVP implementation. Run the quality checks above and test with a varied set of real audio files before relying on its estimates.


## Personal taste feedback (v0.2)

Rate tracks 1–5 in the Library & taste tab. Ratings 4–5 are likes, 1–2 are dislikes, and 3 is neutral. When feedback is available, playlist ranking blends 65% activity fit with 35% similarity to a weighted profile of tempo, energy, and brightness.

This is a transparent feature-based heuristic, not a trained ML model. Ratings and uploaded audio stay in Streamlit session memory and reset when the session ends or the library is cleared.
