import { gsap } from "gsap";
import { createHelmetScene } from "./scene/helmet-scene.js";
import { createGuideDialogue } from "./guide-dialogue.js";
import "./styles.css";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const heroCopy = document.querySelector(".hero-copy");
const visual = document.querySelector(".hero-visual");
const guideBubble = document.querySelector("#guide-bubble");
const guideAnchor = document.querySelector("#guide-anchor");

let introTimeline;

function initEntrance() {
  if (reduceMotion.matches) {
    hero.classList.add("is-ready");
    return;
  }

  introTimeline = gsap.timeline({ defaults: { ease: "power3.out" } })
    .set([heroCopy, visual], { autoAlpha: 1 })
    .from(".eyebrow", { y: 12, autoAlpha: 0, duration: 0.55 })
    .from(".hero h1", { yPercent: 18, autoAlpha: 0, duration: 0.9 }, "-=0.25")
    .from(".hero-description, .scroll-cue", { y: 12, autoAlpha: 0, duration: 0.65, stagger: 0.1 }, "-=0.45")
    .from(".hero-visual", { clipPath: "inset(8% 0 0 0)", autoAlpha: 0, duration: 1.1 }, "-=0.8")
    .add(() => hero.classList.add("is-ready"));
}

initEntrance();

const canvas = document.querySelector("#hero-canvas");
const fallback = document.querySelector("#canvas-fallback");
const scene = createHelmetScene(canvas, {
  reducedMotion: reduceMotion.matches,
  onAnchor: ({ x, y }) => {
    if (!guideAnchor) return;
    guideAnchor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }
});

if (!scene) {
  fallback.hidden = false;
  visual.classList.add("has-fallback");
  guideAnchor.hidden = true;
}

const guide = createGuideDialogue({
  bubble: guideBubble,
  text: document.querySelector("#guide-message"),
  soundButton: document.querySelector("#guide-sound")
});

let isInView = true;
let isDocumentVisible = document.visibilityState === "visible";

function syncSceneVisibility() {
  scene?.setVisible(isInView && isDocumentVisible);
}

const visibilityObserver = new IntersectionObserver(([entry]) => {
  isInView = entry.isIntersecting;
  syncSceneVisibility();
}, { threshold: 0.05 });

visibilityObserver.observe(visual);

document.addEventListener("visibilitychange", () => {
  isDocumentVisible = document.visibilityState === "visible";
  syncSceneVisibility();
});

const onMotionPreferenceChange = (event) => {
  scene?.setReducedMotion(event.matches);
  if (event.matches) {
    introTimeline?.progress(1).pause();
    hero.classList.add("is-ready");
  }
};

reduceMotion.addEventListener("change", onMotionPreferenceChange);

window.addEventListener("pagehide", () => {
  visibilityObserver.disconnect();
  reduceMotion.removeEventListener("change", onMotionPreferenceChange);
  guide.dispose();
  scene?.dispose();
}, { once: true });
