# MATSONG AI DJ — Build Prompt and Self-Review

## Approved build prompt

Act as a senior Python audio-software engineer, product designer, and QA reviewer. Build **MATSONG AI DJ**, a local-first personal music analysis and playlist-ordering tool that can later integrate with the MATSONG music player.

### Product outcome
A user can upload a personal collection of audio files, inspect measurable audio characteristics, choose a listening activity, and receive a transparent listening order. Deliver a working MVP rather than a mockup.

### Engineering requirements
1. Use maintained, documented Python libraries and a small dependency surface.
2. Use librosa for audio decoding and signal-derived features; use Streamlit for a fast, accessible local interface.
3. Keep analysis logic separate from UI code and make the recommendation engine independently testable.
4. Support WAV, FLAC, OGG, MP3, and M4A where system decoders permit; explain decoder limitations rather than silently claiming universal support.
5. Extract tempo, RMS-based energy, spectral centroid/brightness, chroma-based estimated key, and an analysis-window duration.
6. Provide Focus, Workout, Chill, and Balanced presets with visible target logic.
7. Recommend tracks and order them using explainable feature distances. Label all scores as heuristics.
8. Keep uploaded bytes in memory, enforce a 30 MB per-file cap, a 200 MB session-library cap, and a 50-track cap; analyze no more than 90 seconds per track in this MVP.
9. Provide audio preview, a track table, and CSV export with spreadsheet-formula protection for track names.
10. Include type-aware functions, clear errors, pytest coverage, Ruff configuration, setup instructions, and GitHub Actions CI.
11. Use MATSONG's black/charcoal/white/crimson identity with responsive layout and accessible labels.
12. Do not add paid services, API keys, external AI calls, Spotify integration, telemetry, or cloud storage.

### Acceptance criteria
- A clean environment can install dependencies and launch the app using the documented commands.
- Feature extraction returns finite values for a valid WAV fixture and rejects empty, oversized, or undecodable inputs with a useful error.
- Activity ranking prefers tracks closer to the selected target.
- Playlist generation is deterministic, respects the requested limit, removes duplicate IDs, and handles empty/single-track inputs.
- The UI previews uploaded tracks and exports the generated order.
- Automated tests and CI run without relying on network audio samples.

## Self-review before implementation

| Risk / weak assumption | Review decision |
|---|---|
| The current Python Workshop uses Pyodide; native audio dependencies may not be compatible. | Build this as an independent CPython project under python-lab/projects, not as a browser-workshop template. |
| Calling the recommender "AI" could imply a trained model that does not exist. | Keep the product name, but describe v1 as signal-feature analysis plus deterministic heuristics. |
| BPM and key estimates are not always reliable, especially with short, noisy, or rhythmically complex music. | Label them estimates; expose key confidence only as a relative index, not a probability. |
| Full-track analysis could be slow and memory-heavy. | Bound each analysis to a 90-second window, cap each upload at 30 MB, and cap the session library at 200 MB / 50 tracks. |
| Audio decoding differs across systems. | Recommend WAV/FLAC/OGG and document that MP3/M4A depend on installed codecs. |
| A playlist order is not the same as a DJ mix. | Do not claim crossfades, beatmatching, live mixing, or seamless transitions. |
| Uploaded filenames are untrusted and CSV can trigger spreadsheet formulas. | Never use names as filesystem paths; escape formula-leading names in exported CSV. |
| Essentia has powerful descriptors but its AGPLv3 license needs careful product review. | Do not introduce it into this first release. |
| Basic Pitch solves audio-to-MIDI transcription, not the core playlist ranking problem. | Keep it out of the runtime dependency set. |
| A deep-learning stack adds install weight without user-preference data. | Defer model training until explicit feedback and enough listening data exist. |

## Reference research

- librosa: feature extraction, spectral descriptors, chroma, and beat tracking.
- Streamlit: documented file uploader and audio playback components.
- Essentia: reviewed as a rich music-information-retrieval toolkit; licensing makes it a deliberate non-choice for this MVP.
- Spotify Basic Pitch: reviewed as a focused audio-to-MIDI model; not relevant to the MVP's central recommendation task.
- TorchAudio: reviewed; the project documentation describes its transition to a maintenance phase, so it is not selected as the primary analysis layer.

## Post-implementation review checklist

- [ ] Confirm the app starts in a clean Python 3.11–3.13 environment.
- [ ] Run Ruff and pytest.
- [ ] Test a valid WAV/FLAC/OGG file and at least one MP3/M4A file on the target OS.
- [ ] Test corrupt, empty, short, and oversized uploads.
- [ ] Verify uploaded names are never used as filesystem paths.
- [ ] Verify duplicate uploads are deduplicated and the clear-library control resets state.
- [ ] Check the interface at desktop and mobile widths.
- [ ] Confirm all limitations are visible and no AI, mixing, or privacy claim exceeds implementation evidence.


## Personalization extension

Explicit 1–5 track ratings create a session-only preference profile. Positive ratings pull the profile toward the liked tracks; negative ratings contribute a smaller opposing weight. Personalized ranking blends activity fit (65%) and taste similarity (35%). The profile uses BPM, energy, and brightness only; it is not a trained model and does not persist after the session.

### Additional acceptance criteria
- Neutral-only ratings do not activate a taste profile.
- Likes and dislikes influence the profile in opposite directions.
- Similarity scoring rewards tracks close to the profile.
- Personalized playlist scores expose their activity and taste components for auditability.
