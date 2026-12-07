import { gsap } from "gsap";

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

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  const state = {
    section: "hero",
    index: 0,
    soundEnabled: false,
    disposed: false,
    timer: undefined,
    active: true,
    paused: false
  };

  if (!synth) {
    soundButton.disabled = true;
    soundButton.setAttribute("aria-label", "Voice unavailable in this browser");
    soundButton.title = "Voice unavailable in this browser";
  }

  const stopSpeech = () => synth?.cancel();

  const speak = () => {
    if (!synth || !state.soundEnabled || !state.active || state.paused || state.disposed) return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text.textContent);
    utterance.lang = "en-US";
    utterance.rate = 0.94;
    utterance.pitch = 0.96;
    utterance.volume = 0.82;
    synth.speak(utterance);
  };

  const render = ({ announce = true, animate = true } = {}) => {
    const lines = scripts[state.section];
    const nextText = lines[state.index % lines.length];
    state.index += 1;

    const applyText = () => {
      if (state.disposed) return;
      text.textContent = nextText;
      bubble.setAttribute("aria-label", `APEX guide: ${nextText} Press to show the next message.`);
      if (announce) speak();
    };

    if (reduceMotion.matches || !animate) {
      applyText();
      return;
    }

    gsap.to(bubble, {
      autoAlpha: 0,
      scale: 0.96,
      duration: 0.18,
      ease: "power1.out",
      onComplete: () => {
        applyText();
        gsap.to(bubble, { autoAlpha: 1, scale: 1, duration: 0.36, ease: "power2.out" });
      }
    });
  };

  const showNext = () => render();
  const setSection = (section) => {
    if (section === state.section) return;
    state.section = section;
    state.index = 0;
    render();
    startCycle();
  };

  const stopCycle = () => {
    if (state.timer) window.clearInterval(state.timer);
    state.timer = undefined;
  };

  const startCycle = () => {
    stopCycle();
    if (state.disposed || state.paused || document.visibilityState !== "visible") return;
    state.timer = window.setInterval(() => render(), 11500);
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
  const onPointerEnter = () => {
    state.paused = true;
    stopCycle();
    stopSpeech();
  };
  const onPointerLeave = () => {
    state.paused = false;
    startCycle();
  };
  const onFocus = () => {
    state.paused = true;
    stopCycle();
  };
  const onBlur = () => {
    state.paused = false;
    startCycle();
  };
  const onVisibility = () => {
    state.active = document.visibilityState === "visible";
    if (!state.active) {
      stopCycle();
      stopSpeech();
    } else {
      startCycle();
    }
  };

  nextButton.addEventListener("click", onNext);
  nextButton.addEventListener("pointerenter", onPointerEnter);
  nextButton.addEventListener("pointerleave", onPointerLeave);
  nextButton.addEventListener("focus", onFocus);
  nextButton.addEventListener("blur", onBlur);
  soundButton.addEventListener("click", onSound);
  document.addEventListener("visibilitychange", onVisibility);

  const sections = [...document.querySelectorAll("#top, #project, .manifesto")];
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setSection(sectionFor(visible.target));
  }, { rootMargin: "-34% 0px -34% 0px", threshold: [0, 0.15, 0.4, 0.7] });
  sections.forEach((section) => observer.observe(section));

  render({ announce: false, animate: false });
  startCycle();

  return {
    dispose() {
      if (state.disposed) return;
      state.disposed = true;
      stopCycle();
      stopSpeech();
      observer.disconnect();
      nextButton.removeEventListener("click", onNext);
      nextButton.removeEventListener("pointerenter", onPointerEnter);
      nextButton.removeEventListener("pointerleave", onPointerLeave);
      nextButton.removeEventListener("focus", onFocus);
      nextButton.removeEventListener("blur", onBlur);
      soundButton.removeEventListener("click", onSound);
      document.removeEventListener("visibilitychange", onVisibility);
      gsap.killTweensOf(bubble);
    }
  };
}
