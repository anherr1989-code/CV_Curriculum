/* ============================================================
   Angel Herrera — 3D landing
   WebGL atmosphere: a data constellation that reacts to the
   pointer and to scroll. Built with Three.js (ES modules).
   ============================================================ */
import * as THREE from "three";

const canvas = document.getElementById("scene");
const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Soft round sprite, drawn once on a canvas so no texture asset ships. */
function makeDotTexture() {
  const size = 64;
  const surface = document.createElement("canvas");
  surface.width = size;
  surface.height = size;

  const context = surface.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.28, "rgba(255, 255, 255, 0.82)");
  gradient.addColorStop(0.55, "rgba(255, 255, 255, 0.28)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(surface);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createExperience() {
  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch (error) {
    return null;
  }

  if (!renderer) return null;

  const isSmall = window.innerWidth < 760;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140);
  camera.position.set(0, 0.4, 16);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.75 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const dot = makeDotTexture();
  const champagne = new THREE.Color("#e8cba2");
  const steel = new THREE.Color("#79aecb");

  /* ---------- Network of nodes ---------- */
  const nodeCount = isSmall ? 66 : 120;
  const nodeRadius = 8.6;
  const nodes = [];

  for (let i = 0; i < nodeCount; i += 1) {
    const radius = 3 + Math.cbrt(Math.random()) * (nodeRadius - 3);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    nodes.push(
      new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.72,
        radius * Math.sin(phi) * Math.sin(theta)
      )
    );
  }

  const nodePositions = new Float32Array(nodeCount * 3);
  const nodeColors = new Float32Array(nodeCount * 3);

  nodes.forEach((node, index) => {
    node.toArray(nodePositions, index * 3);
    const color = champagne.clone().lerp(steel, Math.random() * 0.8);
    const dim = 0.55 + Math.random() * 0.45;
    nodeColors[index * 3] = color.r * dim;
    nodeColors[index * 3 + 1] = color.g * dim;
    nodeColors[index * 3 + 2] = color.b * dim;
  });

  const nodeGeometry = new THREE.BufferGeometry();
  nodeGeometry.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
  nodeGeometry.setAttribute("color", new THREE.BufferAttribute(nodeColors, 3));

  const nodeMaterial = new THREE.PointsMaterial({
    size: 0.22,
    map: dot,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const nodeCloud = new THREE.Points(nodeGeometry, nodeMaterial);

  /* ---------- Links between nearby nodes ---------- */
  const linkVertices = [];
  const maxLinkDistanceSq = 3.1 * 3.1;

  for (let i = 0; i < nodeCount; i += 1) {
    let links = 0;
    for (let j = i + 1; j < nodeCount && links < 3; j += 1) {
      if (nodes[i].distanceToSquared(nodes[j]) < maxLinkDistanceSq) {
        linkVertices.push(
          nodes[i].x, nodes[i].y, nodes[i].z,
          nodes[j].x, nodes[j].y, nodes[j].z
        );
        links += 1;
      }
    }
  }

  const linkGeometry = new THREE.BufferGeometry();
  linkGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(linkVertices), 3)
  );

  const linkMaterial = new THREE.LineBasicMaterial({
    color: 0x8cbdd6,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const linkLines = new THREE.LineSegments(linkGeometry, linkMaterial);

  const network = new THREE.Group();
  network.add(linkLines, nodeCloud);
  scene.add(network);

  /* ---------- Ambient dust ---------- */
  const dustCount = isSmall ? 520 : 980;
  const dustPositions = new Float32Array(dustCount * 3);

  for (let i = 0; i < dustCount; i += 1) {
    const radius = 6 + Math.random() * 20;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    dustPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    dustPositions[i * 3 + 1] = radius * Math.cos(phi) * 0.85;
    dustPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));

  const dustMaterial = new THREE.PointsMaterial({
    color: 0xa8ccdd,
    size: 0.06,
    map: dot,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });

  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  /* ---------- Data floor ---------- */
  const grid = new THREE.GridHelper(96, 48, 0x2d5468, 0x17313f);
  grid.position.y = -8.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  grid.material.depthWrite = false;
  scene.add(grid);

  /* ---------- Input ---------- */
  const pointer = { x: 0, y: 0 };
  let pointerSmoothed = { x: 0, y: 0 };

  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    pointer.x = 0;
    pointer.y = 0;
  });

  /* ---------- Resize ---------- */
  let resizeRaf = 0;

  function applySize() {
    resizeRaf = 0;
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);

    if (reduceQuery.matches) renderer.render(scene, camera);
  }

  function resize() {
    if (!resizeRaf) resizeRaf = window.requestAnimationFrame(applySize);
  }

  window.addEventListener("resize", resize);
  applySize();

  /* ---------- Animation ---------- */
  let frameId = 0;
  let running = false;
  let lastTime = 0;

  function renderFrame() {
    const now = performance.now();
    const time = now / 1000;
    const scrollProgress = Math.min(
      1,
      (window.scrollY || window.pageYOffset || 0) / (window.innerHeight || 1)
    );

    pointerSmoothed.x += (pointer.x - pointerSmoothed.x) * 0.045;
    pointerSmoothed.y += (pointer.y - pointerSmoothed.y) * 0.045;

    camera.position.x = pointerSmoothed.x * 1.7;
    camera.position.y = 0.4 - pointerSmoothed.y * 1.15 + scrollProgress * 0.8;
    camera.position.z += (13.2 - scrollProgress * 1.8 - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);

    network.rotation.y = time * 0.028 + scrollProgress * 0.85;
    network.rotation.x = Math.sin(time * 0.13) * 0.06;
    nodeCloud.rotation.z = Math.sin(time * 0.07) * 0.035;

    dust.rotation.y = -time * 0.014 + scrollProgress * 0.2;
    dust.rotation.x = Math.cos(time * 0.09) * 0.04;

    renderer.render(scene, camera);
    if (canvas) canvas.dataset.ready = "true";
    document.documentElement.classList.remove("no-webgl");
    frameId = window.requestAnimationFrame(renderFrame);
  }

  function start() {
    if (running || reduceQuery.matches) return;
    running = true;
    lastTime = performance.now();
    frameId = window.requestAnimationFrame(renderFrame);
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(frameId);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  reduceQuery.addEventListener("change", () => {
    if (reduceQuery.matches) {
      stop();
      renderer.render(scene, camera);
    } else {
      start();
    }
  });

  if (reduceQuery.matches) {
    // One static frame: keeps the depth without motion.
    camera.position.set(0, 0.4, 13.2);
    camera.lookAt(0, 0, 0);
    network.rotation.set(0.04, 0.3, 0);
    renderer.render(scene, camera);
    if (canvas) canvas.dataset.ready = "true";
  } else {
    start();
  }

  return renderer;
}

const experience = createExperience();

if (!experience) {
  document.documentElement.classList.add("no-webgl");
  if (canvas) canvas.remove();
}
