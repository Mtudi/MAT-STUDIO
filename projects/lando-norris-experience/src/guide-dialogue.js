import { gsap } from "gsap";

const scripts = {
  hero: [
    "Welcome to APEX / 04. A study of precision, speed and intent.",
    "Take a moment. The details are where this experience begins.",
    "This is an independent motorsport design and engineering study.",
    "The helmet is a procedural 3D study, created for this experience."
  ],
  project: [
    "Speed is engineered. Explore the thinking behind this concept.",
    "Procedural 3D and considered motion shape this visual study.",
    "Every detail has a purpose. Focus, control, commitment."
  ],
  manifesto: [
    "Less noise. More intent. That is the principle behind APEX.",
    "Precision is not decoration. It is a decision."
  ],
  footer: [
    "Thanks for exploring APEX / 04. Keep looking closer."
  ]
};

export function createGuideDialogue({ bubble, text, soundButton }) {
  if (!bubble || !text) return { dispose() {} };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  const state = {
    section: "hero",
    index: 0,
    disposed: false,
    timer: undefined,
    paused: false,
    soundEnabled: false
  };

  if (soundButton && !synth) {
    soundButton.disabled = true;
    soundButton.setAttribute("aria-label", "Voice unavailable in this browser");
    soundButton.title = "Voice unavailable in this browser";
  }

  const stopSpeech = () => synth?.cancel();
  const speak = ({ force = false } = {}) => {
    if (!synth || !state.soundEnabled || state.disposed || (state.paused && !force) || document.visibilityState !== "visible") return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text.textContent);
    utterance.lang = "en-US";
    utterance.rate = 0.94;
    utterance.pitch = 0.96;
    utterance.volume = 0.82;
    synth.speak(utterance);
  };

  const stopCycle = () => {
    if (state.timer) window.clearInterval(state.timer);
    state.timer = undefined;
  };

  const startCycle = () => {
    stopCycle();
    if (state.disposed || state.paused || document.visibilityState !== "visible") return;
    state.timer = window.setInterval(() => render(), 10500);
  };

  const render = ({ animate = true, forceSpeak = false } = {}) => {
    const lines = scripts[state.section] || scripts.hero;
    const nextText = lines[state.index % lines.length];
    state.index += 1;

    const applyText = () => {
      if (state.disposed) return;
      text.textContent = nextText;
      bubble.setAttribute("aria-label", `APEX guide: ${nextText} Press to show the next message.`);
      speak({ force: forceSpeak });
    };

    if (!animate || reduceMotion.matches) {
      applyText();
      return;
    }

    gsap.killTweensOf(bubble);
    gsap.to(bubble, {
      autoAlpha: 0,
      scale: 0.96,
      duration: 0.2,
      ease: "power1.out",
      onComplete: () => {
        applyText();
        gsap.to(bubble, { autoAlpha: 1, scale: 1, duration: 0.38, ease: "power2.out" });
      }
    });
  };

  const setSection = (section) => {
    if (section === state.section) return;
    state.section = section;
    state.index = 0;
    render();
    startCycle();
  };

  const sections = [...document.querySelectorAll("#top, #project, #manifesto, #site-footer")];
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;

    const target = visible.target;
    const section = target.id === "project" ? "project"
      : target.id === "manifesto" ? "manifesto"
      : target.id === "site-footer" ? "footer"
      : "hero";
    setSection(section);
  }, { rootMargin: "-36% 0px -36% 0px", threshold: [0, 0.2, 0.5, 0.75] });

  sections.forEach((section) => observer.observe(section));

  const onClick = () => render({ forceSpeak: true });
  const onSound = () => {
    state.soundEnabled = !state.soundEnabled && Boolean(synth);
    soundButton.setAttribute("aria-pressed", String(state.soundEnabled));
    soundButton.dataset.enabled = String(state.soundEnabled);
    soundButton.innerHTML = state.soundEnabled
      ? '<span aria-hidden="true">♫</span><span class="sr-only">Mute guide voice</span>'
      : '<span aria-hidden="true">♪</span><span class="sr-only">Enable guide voice</span>';
    if (state.soundEnabled) speak({ force: true });
    else stopSpeech();
  };
  const onPointerEnter = () => { state.paused = true; stopCycle(); };
  const onPointerLeave = () => { state.paused = false; startCycle(); };
  const onFocus = () => { state.paused = true; stopCycle(); };
  const onBlur = () => { state.paused = false; startCycle(); };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      stopCycle();
      stopSpeech();
    } else {
      startCycle();
    }
  };
  const onMotionChange = (event) => {
    if (event.matches) gsap.killTweensOf(bubble);
  };

  bubble.addEventListener("click", onClick);
  soundButton?.addEventListener("click", onSound);
  bubble.addEventListener("pointerenter", onPointerEnter);
  bubble.addEventListener("pointerleave", onPointerLeave);
  bubble.addEventListener("focus", onFocus);
  bubble.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);
  reduceMotion.addEventListener("change", onMotionChange);

  render({ animate: false });
  startCycle();

  return {
    dispose() {
      if (state.disposed) return;
      state.disposed = true;
      stopCycle();
      stopSpeech();
      observer.disconnect();
      bubble.removeEventListener("click", onClick);
      soundButton?.removeEventListener("click", onSound);
      bubble.removeEventListener("pointerenter", onPointerEnter);
      bubble.removeEventListener("pointerleave", onPointerLeave);
      bubble.removeEventListener("focus", onFocus);
      bubble.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", onMotionChange);
      gsap.killTweensOf(bubble);
    }
  };
}
