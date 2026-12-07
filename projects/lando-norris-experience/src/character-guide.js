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

export function initCharacterGuide() {
  const button = document.querySelector("#guide-bubble");
  const message = document.querySelector("#guide-message");
  const visual = document.querySelector(".hero-visual");
  if (!button || !message || !visual) return () => {};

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

  const renderMessage = (animate = true) => {
    const lines = dialogue[sectionKey] || dialogue.hero;
    const next = lines[messageIndex % lines.length];
    messageIndex += 1;

    if (reduceMotion.matches || !animate) {
      message.textContent = next;
      return;
    }

    gsap.to(button, {
      autoAlpha: 0,
      scale: 0.94,
      duration: 0.2,
      ease: "power1.out",
      onComplete: () => {
        if (disposed) return;
        message.textContent = next;
        gsap.to(button, { autoAlpha: 1, scale: 1, duration: 0.42, ease: "back.out(1.5)" });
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
    intervalId = window.setInterval(() => renderMessage(), 10500);
  };

  const setSection = (key) => {
    if (key === sectionKey) return;
    sectionKey = key;
    messageIndex = 0;
    renderMessage();
    startCycle();
  };

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    const match = sections.find(([node]) => node === visible.target);
    if (match) setSection(match[1]);
  }, { rootMargin: "-38% 0px -38% 0px", threshold: [0, 0.15, 0.4, 0.7] });

  sections.forEach(([node]) => observer.observe(node));

  button.addEventListener("click", renderMessage);
  button.addEventListener("pointerenter", () => { paused = true; stopCycle(); });
  button.addEventListener("pointerleave", () => { paused = false; startCycle(); });
  button.addEventListener("focus", () => { paused = true; stopCycle(); });
  button.addEventListener("blur", () => { paused = false; startCycle(); });

  const onVisibility = () => {
    if (document.visibilityState === "hidden") stopCycle();
    else startCycle();
  };
  const onMotionChange = (event) => {
    if (event.matches) gsap.killTweensOf(button);
  };
  document.addEventListener("visibilitychange", onVisibility);
  reduceMotion.addEventListener("change", onMotionChange);

  renderMessage(false);
  startCycle();

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    stopCycle();
    observer.disconnect();
    button.removeEventListener("click", renderMessage);
    document.removeEventListener("visibilitychange", onVisibility);
    reduceMotion.removeEventListener("change", onMotionChange);
    gsap.killTweensOf(button);
  };
  window.addEventListener("pagehide", cleanup, { once: true });
  return cleanup;
}
