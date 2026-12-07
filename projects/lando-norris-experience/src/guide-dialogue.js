const scripts = {
  hero: [
    "Welcome to APEX / 04. This is an independent motorsport design study.",
    "Take a moment. The details are where the engineering story begins.",
    "This helmet form is built procedurally, specifically for this experience.",
    "Precision is not decoration. Every detail has a reason."
  ],
  project: [
    "You're in the mindset section. Speed starts long before the track.",
    "This concept explores focus, control, and commitment through design.",
    "The motion here is deliberately restrained. Nothing moves without purpose."
  ],
  manifesto: [
    "Less noise. More intent. That's the principle behind APEX / 04.",
    "Thanks for exploring the project. You can revisit the 3D study above."
  ]
};

const sectionFor = (element) => {
  if (element?.matches(".manifesto")) return "manifesto";
  if (element?.matches("#project")) return "project";
  return "hero";
};

export function createGuideDialogue({ bubble, text, soundButton, nextButton }) {
  if (!bubble || !text || !soundButton || !nextButton) return { dispose() {} };

  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  const state = {
    section: "hero",
    index: 0,
    soundEnabled: false,
    disposed: false,
    timer: undefined,
    active: true
  };

  const render = () => {
    const lines = scripts[state.section];
    text.textContent = lines[state.index % lines.length];
    bubble.setAttribute("aria-label", `APEX guide: ${text.textContent} Press to show the next message.`);
    nextButton.setAttribute("aria-label", "Show next APEX guide message");
  };

  const stopSpeech = () => synth?.cancel();

  const speak = () => {
    if (!synth || !state.soundEnabled || !state.active || state.disposed) return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text.textContent);
    utterance.lang = "en-US";
    utterance.rate = 0.94;
    utterance.pitch = 0.96;
    utterance.volume = 0.82;
    synth.speak(utterance);
  };

  const showNext = ({ announce = true } = {}) => {
    const lines = scripts[state.section];
    state.index = (state.index + 1) % lines.length;
    render();
    if (announce) speak();
  };

  const setSection = (section) => {
    if (section === state.section) return;
    state.section = section;
    state.index = 0;
    render();
    if (state.soundEnabled) speak();
  };

  const setSound = (enabled) => {
    state.soundEnabled = enabled && Boolean(synth);
    soundButton.setAttribute("aria-pressed", String(state.soundEnabled));
    soundButton.dataset.enabled = String(state.soundEnabled);
    soundButton.innerHTML = state.soundEnabled
      ? '<span aria-hidden="true">♫</span><span class="sr-only">Mute guide voice</span>'
      : '<span aria-hidden="true">♪</span><span class="sr-only">Enable guide voice</span>';
    if (state.soundEnabled) speak();
    else stopSpeech();
  };

  const onNext = () => showNext();
  const onSound = () => setSound(!state.soundEnabled);
  const onVisibility = () => {
    state.active = document.visibilityState === "visible";
    if (!state.active) stopSpeech();
  };

  nextButton.addEventListener("click", onNext);
  soundButton.addEventListener("click", onSound);
  document.addEventListener("visibilitychange", onVisibility);

  const sections = [...document.querySelectorAll("#top, #project, .manifesto")];
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setSection(sectionFor(visible.target));
  }, { threshold: [0.25, 0.55] });
  sections.forEach((section) => observer.observe(section));

  render();
  state.timer = window.setInterval(() => {
    if (state.active && document.visibilityState === "visible") showNext();
  }, 11500);

  return {
    dispose() {
      if (state.disposed) return;
      state.disposed = true;
      window.clearInterval(state.timer);
      observer.disconnect();
      nextButton.removeEventListener("click", onNext);
      soundButton.removeEventListener("click", onSound);
      document.removeEventListener("visibilitychange", onVisibility);
      stopSpeech();
    }
  };
}
