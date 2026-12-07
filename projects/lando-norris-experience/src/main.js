import { gsap } from "gsap";
import { createHelmetScene } from "./scene/helmet-scene.js";
import "./styles.css";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const heroCopy = document.querySelector(".hero-copy");
const visual = document.querySelector(".hero-visual");

function initEntrance() {
  if (reduceMotion.matches) {
    hero.classList.add("is-ready");
    return;
  }

  gsap.timeline({ defaults: { ease: "power3.out" } })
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
const scene = createHelmetScene(canvas, { reducedMotion: reduceMotion.matches });

if (!scene) {
  fallback.hidden = false;
  visual.classList.add("has-fallback");
}

reduceMotion.addEventListener("change", (event) => {
  scene?.setReducedMotion(event.matches);
  if (event.matches) {
    gsap.globalTimeline.timeScale(1);
  }
});

const visibilityObserver = new IntersectionObserver(([entry]) => {
  scene?.setVisible(entry.isIntersecting && document.visibilityState === "visible");
}, { threshold: 0.05 });

visibilityObserver.observe(visual);

document.addEventListener("visibilitychange", () => {
  scene?.setVisible(document.visibilityState === "visible");
});

window.addEventListener("pagehide", () => {
  visibilityObserver.disconnect();
  scene?.dispose();
}, { once: true });
