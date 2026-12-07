import { gsap } from "gsap";

const dialogue = {
  hero: [
    "Welcome to APEX / 04. A study of precision, speed and intent.",
    "Take a moment. The details are where this experience begins.",
    "This is an independent motorsport design and engineering study."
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

export function createGuideDialogue({ bubble, text }) {
  if (!bubble || !text) return { dispose() {} };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sections = [
    ["#top", "hero"],
    ["#project", "project"],
    ["#manifesto", "manifesto"],
    ["#site-footer", "footer"]
  ].map(([selector, key]) => [document.querySelector(selector), key]).filter(([node]) => node);

  let sectionKey = "hero";
  let messageIndex = 0;
  let intervalId;
  let disposed = false;
  let paused = false;

  const showMessage = (animate = true) => {
    const messages = dialogue[sectionKey] || dialogue.hero;
    const nextMessage = messages[messageIndex % messages.length];
    messageIndex += 1;

    if (!animate || reduceMotion.matches) {
      text.textContent = nextMessage;
      return;
    }

    gsap.to(bubble, {
      autoAlpha: 0,
      scale: 0.96,
      duration: 0.22,
      ease: "power1.out",
      onComplete: () => {
        if (disposed) return;
        text.textContent = nextMessage;
        gsap.to(bubble, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "power2.out" });
      }
    });
  };

  const stopCycle = () => {
    if (intervalId) window.clearInterval(intervalId);
    intervalId = undefined;
  };
  const startCycle = () => {
    stopCycle();
    if (disposed || paused || document.visibilityState !== "visible") return;
    intervalId = window.setInterval(() => showMessage(), 10500);
  };

  const setSection = (nextSection) => {
    if (nextSection === sectionKey) return;
    sectionKey = nextSection;
    messageIndex = 0;
    showMessage();
    startCycle();
  };

  const observer = new IntersectionObserver((entries) => {
    const current = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;
    const match = sections.find(([element]) => element === current.target);
    if (match) setSection(match[1]);
  }, { rootMargin: "-38% 0px -38% 0px", threshold: [0, 0.15, 0.4, 0.7] });

  sections.forEach(([element]) => observer.observe(element));

  const onClick = () => showMessage();
  const onPointerEnter = () => { paused = true; stopCycle(); };
  const onPointerLeave = () => { paused = false; startCycle(); };
  const onFocus = () => { paused = true; stopCycle(); };
  const onBlur = () => { paused = false; startCycle(); };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") stopCycle();
    else startCycle();
  };
  const onMotionChange = (event) => {
    if (event.matches) gsap.killTweensOf(bubble);
  };

  bubble.addEventListener("click", onClick);
  bubble.addEventListener("pointerenter", onPointerEnter);
  bubble.addEventListener("pointerleave", onPointerLeave);
  bubble.addEventListener("focus", onFocus);
  bubble.addEventListener("blur", onBlur);
  document.addEventListener("visibilitychange", onVisibility);
  reduceMotion.addEventListener("change", onMotionChange);

  showMessage(false);
  startCycle();

  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      stopCycle();
      observer.disconnect();
      bubble.removeEventListener("click", onClick);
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
