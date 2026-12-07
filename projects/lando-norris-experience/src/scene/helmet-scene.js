import * as THREE from "three";
import { gsap } from "gsap";

export function createHelmetScene(canvas, { reducedMotion = false, onAnchor } = {}) {
  if (!canvas || !("WebGLRenderingContext" in window || "WebGL2RenderingContext" in window)) {
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });
  } catch {
    return null;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
  camera.position.set(0, 0.1, 7.2);

  const group = new THREE.Group();
  const character = new THREE.Group();
  group.add(character);
  scene.add(group);

  const shellMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xc8d0c2,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.18
  });
  const visorMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x111713,
    metalness: 0.82,
    roughness: 0.16,
    clearcoat: 1,
    transparent: true,
    opacity: 0.94
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xc7f36b,
    metalness: 0.32,
    roughness: 0.28
  });

  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), shellMaterial);
  shell.scale.set(0.92, 1.12, 0.82);
  character.add(shell);

  const lowerShell = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.075, 12, 72, Math.PI * 1.42), shellMaterial);
  lowerShell.rotation.x = Math.PI * 0.5;
  lowerShell.rotation.z = Math.PI * 0.28;
  lowerShell.position.set(0, -0.45, 0.28);
  lowerShell.scale.set(1, 0.74, 1);
  character.add(lowerShell);

  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.72, 48, 32, 0, Math.PI * 2, 0.58, 0.7), visorMaterial);
  visor.position.set(0, 0.02, 0.57);
  visor.scale.set(1.04, 0.52, 0.35);
  character.add(visor);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.52, 0.035), accentMaterial);
  stripe.position.set(0.48, 0.02, 0.69);
  stripe.rotation.z = -0.14;
  character.add(stripe);

  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.018, 8, 72), accentMaterial);
  crown.position.set(0, 0.78, 0.05);
  crown.rotation.x = Math.PI * 0.5;
  crown.scale.set(1.2, 0.78, 1);
  character.add(crown);

  const ambient = new THREE.HemisphereLight(0xe5f0d7, 0x20251e, 2.1);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xf2f4df, 3.2);
  key.position.set(-3.5, 4, 5);
  scene.add(key);

  const rim = new THREE.PointLight(0xc7f36b, 18, 12);
  rim.position.set(3, -1.2, 2.8);
  scene.add(rim);

  const fill = new THREE.PointLight(0x9aa8bd, 9, 10);
  fill.position.set(-3, 0.5, -2);
  scene.add(fill);

  const state = { visible: true, disposed: false, reducedMotion };
  const guideAnchor = new THREE.Vector3(0, 1.36, 0.12);
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

  const render = () => {
    if (state.disposed || !state.visible) return;

    camera.updateMatrixWorld();
    group.updateMatrixWorld(true);

    if (onAnchor) {
      const projected = guideAnchor.clone();
      character.localToWorld(projected);
      projected.project(camera);
      const bounds = canvas.getBoundingClientRect();
      const x = clamp((projected.x * 0.5 + 0.5) * bounds.width, 96, bounds.width - 96);
      const minAnchorY = window.matchMedia("(max-width: 560px)").matches ? 150 : 205;
      const y = clamp((-projected.y * 0.5 + 0.5) * bounds.height, minAnchorY, bounds.height - 18);
      onAnchor({ x, y });
    }

    renderer.render(scene, camera);
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  };

  let resizeObserver;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", resize);
  }

  let rotationTween;
  let pointerTween;

  const startIdleMotion = () => {
    if (rotationTween || state.reducedMotion || !state.visible) return;
    rotationTween = gsap.to(group.rotation, {
      y: 0.28,
      x: 0.045,
      duration: 5.5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      onUpdate: render
    });
  };

  const onPointerMove = (event) => {
    if (state.reducedMotion || !state.visible || event.pointerType !== "mouse") return;
    const bounds = canvas.getBoundingClientRect();
    const nx = ((event.clientX - bounds.left) / Math.max(1, bounds.width)) * 2 - 1;
    const ny = ((event.clientY - bounds.top) / Math.max(1, bounds.height)) * 2 - 1;
    gsap.killTweensOf(character.rotation);
    pointerTween = gsap.to(character.rotation, {
      y: THREE.MathUtils.clamp(nx, -1, 1) * 0.14,
      x: THREE.MathUtils.clamp(ny, -1, 1) * -0.08,
      duration: 0.7,
      ease: "power3.out",
      overwrite: true,
      onUpdate: render
    });
  };

  const onPointerLeave = () => {
    if (state.reducedMotion || !state.visible) return;
    gsap.killTweensOf(character.rotation);
    pointerTween = gsap.to(character.rotation, {
      x: 0,
      y: 0,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: render
    });
  };

  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave);
  resize();
  startIdleMotion();

  const onContextLost = (event) => {
    event.preventDefault();
    rotationTween?.pause();
    pointerTween?.pause();
  };
  const onContextRestored = () => {
    if (!state.reducedMotion && state.visible) rotationTween?.resume();
    render();
  };
  canvas.addEventListener("webglcontextlost", onContextLost, false);
  canvas.addEventListener("webglcontextrestored", onContextRestored, false);

  return {
    setVisible(visible) {
      state.visible = visible;
      if (visible) {
        rotationTween?.resume();
        render();
      } else {
        rotationTween?.pause();
        pointerTween?.pause();
      }
    },
    setReducedMotion(value) {
      state.reducedMotion = value;
      if (value) {
        rotationTween?.kill();
        pointerTween?.kill();
        rotationTween = undefined;
        pointerTween = undefined;
        group.rotation.set(0, 0, 0);
        character.rotation.set(0, 0, 0);
        render();
      } else {
        startIdleMotion();
      }
    },
    dispose() {
      if (state.disposed) return;
      state.disposed = true;
      rotationTween?.kill();
      pointerTween?.kill();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((object) => {
        if (!object.isMesh) return;
        geometries.add(object.geometry);
        const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
        meshMaterials.forEach((material) => materials.add(material));
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
    }
  };
}
