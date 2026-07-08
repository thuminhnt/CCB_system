import * as THREE from "three";
import type { StoryRoomId } from "./storyRoomDefs";

const GOLD = 0xc9933a;
const RED = 0x9b1c1c;
const TEAL = 0x1a4a6e;
const CREAM = 0xf0e8d8;

export type EraGraphicRoom = {
  group: THREE.Group;
  accentLight: THREE.PointLight;
  tick: (elapsed: number, focus: number, mouseX: number, mouseY: number) => void;
  videoCleanup?: () => void;
};

function emissiveMat(color: number, opacity = 1): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.2,
    metalness: 0.4,
    roughness: 0.35,
    transparent: opacity < 1,
    opacity,
  });
}

function glowMat(color: number, opacity: number): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}

function createParticles(
  count: number,
  spread: [number, number, number],
  color: number,
  size: number
): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * spread[0];
    positions[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
    positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
}

function waveMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(TEAL) },
      uHighlight: { value: new THREE.Color(GOLD) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(pos.x * 0.65 + uTime * 1.4) * 0.45;
        wave += sin(pos.x * 1.2 - uTime * 0.9 + pos.y * 0.5) * 0.2;
        pos.z += wave;
        vWave = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uHighlight;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float crest = smoothstep(0.15, 0.55, vWave + 0.35);
        vec3 col = mix(uColor * 0.5, uHighlight, crest * 0.35);
        col += uHighlight * (1.0 - vUv.y) * 0.08;
        gl_FragColor = vec4(col, 0.92);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
  });
}

function buildStarShape(outer: number, inner: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

const NIGHT = 0x0a1020;
const NAVY_SKY = 0x020612;
const AMBER_MOON = 0xc9933a;
const MOON_PALE = 0xe8d4a8;
const CLAY_WALL = 0x2a2018;
const THATCH_ROOF = 0x4a3828;
const EARTH_FLOOR = 0x141820;

function lowPolyMat(
  color: number,
  opts?: {
    emissive?: number;
    emissiveIntensity?: number;
    roughness?: number;
    metalness?: number;
    opacity?: number;
    side?: THREE.Side;
  }
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: opts?.emissive ?? 0x000000,
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
    metalness: opts?.metalness ?? 0.05,
    roughness: opts?.roughness ?? 0.92,
    flatShading: true,
    transparent: (opts?.opacity ?? 1) < 1,
    opacity: opts?.opacity ?? 1,
    side: opts?.side ?? THREE.FrontSide,
  });
}

type FireflySwarm = {
  points: THREE.Points;
  base: Float32Array;
  phases: Float32Array;
};

function createFireflySwarm(
  count: number,
  spread: [number, number, number],
  size: number
): FireflySwarm {
  const positions = new Float32Array(count * 3);
  const base = new Float32Array(count * 3);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    base[i * 3] = (Math.random() - 0.5) * spread[0];
    base[i * 3 + 1] = -0.2 + Math.random() * spread[1];
    base[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
    phases[i] = Math.random() * Math.PI * 2;
    positions[i * 3] = base[i * 3];
    positions[i * 3 + 1] = base[i * 3 + 1];
    positions[i * 3 + 2] = base[i * 3 + 2];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: AMBER_MOON,
      size,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
  );

  return { points, base, phases };
}

function tickFireflies(
  swarm: FireflySwarm,
  elapsed: number,
  focus: number,
  driftX: number
): void {
  const pos = swarm.points.geometry.attributes.position as THREE.BufferAttribute;
  const mat = swarm.points.material as THREE.PointsMaterial;

  for (let i = 0; i < swarm.phases.length; i += 1) {
    const phase = swarm.phases[i];
    const flicker = 0.35 + 0.65 * Math.sin(elapsed * 2.8 + phase) ** 2;
    pos.setX(i, swarm.base[i * 3] + Math.sin(elapsed * 0.38 + phase) * 0.42 + driftX);
    pos.setY(
      i,
      swarm.base[i * 3 + 1] + Math.sin(elapsed * 0.52 + phase * 1.4) * 0.28 * focus
    );
    pos.setZ(i, swarm.base[i * 3 + 2] + Math.cos(elapsed * 0.31 + phase) * 0.24);
    if (i % 9 === 0) {
      mat.opacity = 0.35 + flicker * 0.55 * focus;
    }
  }
  pos.needsUpdate = true;
}

/** Low-poly nhà tranh Bắc Bộ — museum diorama, không bo tròn kiểu cartoon */
function buildLowPolyThatchHut(
  width: number,
  depth: number,
  wallColor: number,
  roofColor: number,
  windowGlow: boolean
): THREE.Group {
  const hut = new THREE.Group();
  const groundY = -2.2;
  const wallH = 1.45;
  const wallMat = lowPolyMat(wallColor, { roughness: 0.96 });
  const roofMat = lowPolyMat(roofColor, { roughness: 0.9 });

  const stoop = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.08, 0.12, depth * 0.55),
    lowPolyMat(0x1a1410, { roughness: 0.98 })
  );
  stoop.position.set(0, groundY + 0.06, depth * 0.38);
  hut.add(stoop);

  const walls = new THREE.Mesh(new THREE.BoxGeometry(width, wallH, depth, 1, 1, 1), wallMat);
  walls.position.y = groundY + wallH * 0.5 + 0.12;
  hut.add(walls);

  const roofRise = width * 0.48;
  const roofSpan = width * 1.12;
  const roofLeft = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.hypot(roofSpan * 0.5, roofRise), depth * 1.05),
    roofMat
  );
  roofLeft.rotation.set(-Math.atan2(roofRise, roofSpan * 0.5), 0, 0);
  roofLeft.position.set(-roofSpan * 0.25, groundY + wallH + roofRise * 0.38 + 0.12, 0);
  hut.add(roofLeft);

  const roofRight = roofLeft.clone();
  roofRight.rotation.x = Math.atan2(roofRise, roofSpan * 0.5);
  roofRight.position.x = roofSpan * 0.25;
  hut.add(roofRight);

  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(roofSpan * 0.06, roofRise * 0.08, depth * 1.02),
    lowPolyMat(0x3a2c1c, { roughness: 0.94 })
  );
  ridge.position.y = groundY + wallH + roofRise + 0.08;
  hut.add(ridge);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.2, wallH * 0.52, 0.07),
    lowPolyMat(0x120c08, { roughness: 1 })
  );
  door.position.set(0, groundY + wallH * 0.38 + 0.12, depth * 0.5 + 0.04);
  hut.add(door);

  if (windowGlow) {
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.14, wallH * 0.22),
      glowMat(AMBER_MOON, 0.55)
    );
    glow.position.set(width * 0.22, groundY + wallH * 0.58 + 0.12, depth * 0.5 + 0.05);
    hut.add(glow);

    const lamp = new THREE.PointLight(AMBER_MOON, 0.15, 5, 2);
    lamp.position.set(width * 0.22, groundY + wallH * 0.55, depth * 0.55);
    hut.add(lamp);
  }

  return hut;
}

function buildBambooCluster(
  stalkCount: number,
  quality: "high" | "low"
): THREE.Group {
  const cluster = new THREE.Group();
  const stalkMat = lowPolyMat(0x3a5628, {
    emissive: 0x142010,
    emissiveIntensity: 0.25,
    roughness: 0.94,
  });
  const nodeMat = lowPolyMat(0x4a6834, { roughness: 0.92 });
  const leafMat = lowPolyMat(0x527a3a, {
    emissive: 0x1a2810,
    emissiveIntensity: 0.12,
    opacity: 0.88,
    side: THREE.DoubleSide,
  });

  for (let s = 0; s < stalkCount; s += 1) {
    const stalk = new THREE.Group();
    const h = 4.8 + (s % 3) * 0.9 + Math.random() * 1.4;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, h, 6), stalkMat);
    body.position.y = -2.2 + h * 0.5;
    stalk.add(body);

    const nodeCount = quality === "high" ? 4 : 3;
    for (let n = 1; n <= nodeCount; n += 1) {
      const node = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 6), nodeMat);
      node.position.y = -2.2 + (h / (nodeCount + 1)) * n;
      stalk.add(node);
    }

    if (quality === "high" || s % 2 === 0) {
      const leafCount = quality === "high" ? 4 : 2;
      for (let l = 0; l < leafCount; l += 1) {
        const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.16), leafMat);
        leaf.position.y = -2.2 + h - 0.35 - l * 0.08;
        leaf.rotation.set(-0.55 + l * 0.18, l * 0.95 + s * 0.3, (l % 2 === 0 ? 1 : -1) * 0.22);
        stalk.add(leaf);
      }
    }

    stalk.position.set((Math.random() - 0.5) * 1.1, 0, (Math.random() - 0.5) * 0.6);
    stalk.rotation.z = (Math.random() - 0.5) * 0.05;
    cluster.add(stalk);
  }

  return cluster;
}

function addLangSenBackdrop(group: THREE.Group, quality: "high" | "low"): void {
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(52, 26),
    new THREE.MeshBasicMaterial({ color: NAVY_SKY })
  );
  sky.position.set(0, 1.8, -14);
  group.add(sky);

  const hillMat = lowPolyMat(0x0a1018, {
    emissive: 0x060810,
    emissiveIntensity: 0.35,
    roughness: 1,
  });
  const layers = quality === "high" ? 3 : 2;
  for (let i = 0; i < layers; i += 1) {
    const hill = new THREE.Mesh(
      new THREE.ConeGeometry(16 + i * 5, 4.5 + i * 1.8, 6, 1),
      hillMat
    );
    hill.position.set(i % 2 === 0 ? -5 : 4.5, -2.4 - i * 0.25, -10 - i * 3.5);
    hill.rotation.y = i * 0.55;
    group.add(hill);
  }

  const moonCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.65, 20),
    new THREE.MeshBasicMaterial({ color: MOON_PALE, transparent: true, opacity: 0.92 })
  );
  moonCore.position.set(4.2, 4.6, -13.2);
  group.add(moonCore);

  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 24),
    glowMat(AMBER_MOON, 0.1)
  );
  moonHalo.position.copy(moonCore.position);
  moonHalo.position.z += 0.05;
  group.add(moonHalo);

  const moonBeam = new THREE.Mesh(
    new THREE.ConeGeometry(9, 18, 24, 1, true),
    glowMat(AMBER_MOON, 0.035)
  );
  moonBeam.rotation.x = Math.PI;
  moonBeam.position.set(3.5, 6, -6);
  group.add(moonBeam);
}

/** 1890 — Làng Sen đêm: low-poly museum diorama, trăng amber, tre, sương, đom đóm */
function create1890Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const groundY = -2.2;

  const accentLight = new THREE.PointLight(AMBER_MOON, 0, 32, 1.6);
  accentLight.position.set(-1.5, 2.2, 4);
  group.add(accentLight);

  const moonLight = new THREE.PointLight(MOON_PALE, 0, 42, 1.4);
  moonLight.position.set(4.2, 5.5, -6);
  group.add(moonLight);

  addLangSenBackdrop(group, quality);

  const nearGround = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 16, 1, 1),
    lowPolyMat(EARTH_FLOOR, { emissive: 0x080c14, emissiveIntensity: 0.2, roughness: 1 })
  );
  nearGround.rotation.x = -Math.PI * 0.5;
  nearGround.position.set(0, groundY, 2);
  group.add(nearGround);

  const midGround = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 14, 1, 1),
    lowPolyMat(0x101820, { emissive: 0x060810, emissiveIntensity: 0.15, roughness: 1 })
  );
  midGround.rotation.x = -Math.PI * 0.5;
  midGround.position.set(0, groundY - 0.08, -1.5);
  group.add(midGround);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 10),
    lowPolyMat(0x1a1814, { roughness: 0.98 })
  );
  path.rotation.x = -Math.PI * 0.5;
  path.position.set(0.3, groundY + 0.02, 3.2);
  group.add(path);

  const hutDefs = [
    { x: -4.6, z: 0.2, w: 2.5, d: 1.85, wall: CLAY_WALL, roof: THATCH_ROOF, glow: true },
    { x: -0.4, z: 1.1, w: 3.1, d: 2.1, wall: 0x322418, roof: 0x524030, glow: true },
    { x: 4.2, z: 0.35, w: 2.35, d: 1.75, wall: CLAY_WALL, roof: THATCH_ROOF, glow: false },
  ] as const;

  hutDefs.forEach((def) => {
    const hut = buildLowPolyThatchHut(def.w, def.d, def.wall, def.roof, def.glow);
    hut.position.set(def.x, 0, def.z);
    hut.rotation.y = def.x < 0 ? 0.08 : -0.06;
    group.add(hut);
  });

  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(4.8, 24),
    lowPolyMat(0x0c1824, {
      emissive: 0x081018,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.35,
    })
  );
  pond.rotation.x = -Math.PI * 0.5;
  pond.position.set(0.8, groundY + 0.03, 4.6);
  group.add(pond);

  const moonReflection = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 16),
    glowMat(MOON_PALE, 0.14)
  );
  moonReflection.rotation.x = -Math.PI * 0.5;
  moonReflection.position.set(2.2, groundY + 0.04, 4.2);
  group.add(moonReflection);

  const lotusCount = quality === "high" ? 11 : 6;
  for (let i = 0; i < lotusCount; i += 1) {
    const px = 0.8 + (Math.random() - 0.5) * 7.5;
    const pz = 3.6 + Math.random() * 2.8;
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.035, 6),
      lowPolyMat(0x2a4a38, { emissive: 0x142820, emissiveIntensity: 0.18 })
    );
    pad.position.set(px, groundY + 0.05, pz);
    group.add(pad);

    if (quality === "high" && i % 3 === 0) {
      const bloom = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.28, 5),
        lowPolyMat(0xc87888, { emissive: 0x502830, emissiveIntensity: 0.35 })
      );
      bloom.position.set(px, groundY + 0.22, pz);
      group.add(bloom);
    }
  }

  const bambooLeft = buildBambooCluster(quality === "high" ? 7 : 4, quality);
  bambooLeft.position.set(-8.8, 0, 2.8);
  bambooLeft.rotation.y = 0.12;
  group.add(bambooLeft);

  const bambooRight = buildBambooCluster(quality === "high" ? 6 : 4, quality);
  bambooRight.position.set(8.4, 0, 3.2);
  bambooRight.rotation.y = -0.18;
  group.add(bambooRight);

  const fogLayerCount = quality === "high" ? 3 : 2;
  const fogMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < fogLayerCount; i += 1) {
    const fogPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(30 + i * 4, 7 + i * 2),
      glowMat(0x0a1428, 0.06 + i * 0.035)
    );
    fogPlane.rotation.x = -Math.PI * 0.5;
    fogPlane.position.set(0, groundY + 0.12 + i * 0.22, 1.5 + i * 2.2);
    fogPlane.userData.phase = i * 1.7;
    fogMeshes.push(fogPlane);
    group.add(fogPlane);
  }

  const fireflies = createFireflySwarm(
    quality === "high" ? 72 : 32,
    [16, 3.8, 8],
    quality === "high" ? 0.07 : 0.055
  );
  fireflies.points.position.y = 0.4;
  group.add(fireflies.points);

  const dustMotes = createParticles(
    quality === "high" ? 48 : 22,
    [14, 4, 6],
    MOON_PALE,
    0.035
  );
  dustMotes.position.y = 0.6;
  group.add(dustMotes);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, mouseX, _mouseY) => {
      accentLight.intensity = 0.45 + focus * 1.6;
      moonLight.intensity = 0.55 + focus * 1.85;
      tickFireflies(fireflies, elapsed, focus, (mouseX - 0.5) * 0.35);
      dustMotes.rotation.y = elapsed * 0.025;
      dustMotes.position.x = (mouseX - 0.5) * 0.8;

      fogMeshes.forEach((plane) => {
        const phase = plane.userData.phase as number;
        plane.position.x = Math.sin(elapsed * 0.12 + phase) * 0.6 * focus;
        const mat = plane.material as THREE.MeshBasicMaterial;
        mat.opacity = (0.05 + (plane.userData.phase as number) * 0.02) + focus * 0.08;
      });
    },
  };
}

/** 1911 — sóng biển + silhouette tàu, hạt phun */
function create1911Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const accentLight = new THREE.PointLight(TEAL, 0, 30, 2);
  accentLight.position.set(0, 2, 2);
  group.add(accentLight);

  const waveMat = waveMaterial();
  for (let i = 0; i < (quality === "high" ? 4 : 2); i += 1) {
    const wave = new THREE.Mesh(new THREE.PlaneGeometry(28, 6, 64, 8), waveMat);
    wave.rotation.x = -Math.PI * 0.42;
    wave.position.set(0, -1.5 + i * 0.9, i * 0.8);
    wave.userData.waveMat = waveMat;
    group.add(wave);
  }

  // Tàu Amiral Latouche-Tréville — con tàu rời Bến Nhà Rồng 1911
  const hull = new THREE.Group() as unknown as THREE.Mesh;
  hull.position.set(-1, 0.35, 1.6);
  group.add(hull);

  // Thân tàu: đáy vát mũi nhọn
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.6, 0.5);
  hullShape.lineTo(2.4, 0.5);
  hullShape.lineTo(3.1, 0);
  hullShape.lineTo(2.2, -0.7);
  hullShape.lineTo(-2.4, -0.7);
  hullShape.closePath();
  const hullBody = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 1.3, bevelEnabled: false }),
    emissiveMat(0x0c1b30, 0.96)
  );
  hullBody.position.z = -0.65;
  hull.add(hullBody);

  // Sọc mạn tàu vàng
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.12, 1.34),
    emissiveMat(GOLD, 0.85)
  );
  stripe.position.set(0.1, 0.34, 0);
  hull.add(stripe);

  // Ca-bin boong
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.7, 1.05),
    emissiveMat(0x12263f, 0.95)
  );
  deck.position.set(-0.2, 0.9, 0);
  hull.add(deck);

  // Hai ống khói nghiêng nhả khói
  [-0.7, 0.5].forEach((fx) => {
    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 1.5, 12),
      emissiveMat(0x7a1f18, 0.95)
    );
    funnel.position.set(fx, 1.85, 0);
    funnel.rotation.z = 0.12;
    hull.add(funnel);
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.14, 12),
      emissiveMat(0x1a1008, 1)
    );
    cap.position.set(fx + 0.16, 2.6, 0);
    cap.rotation.z = 0.12;
    hull.add(cap);
  });

  // Cột buồm + cờ nhỏ (giữ tên `sail` cho animation)
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.07, 3.4, 8),
    emissiveMat(0xd8c9a0, 0.9)
  );
  mast.position.set(1.9, 2, 0);
  hull.add(mast);

  const sail = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.9, 8, 4),
    glowMat(CREAM, 0.3)
  );
  sail.position.set(2.6, 3, 0.02);
  hull.add(sail);

  const spray = createParticles(quality === "high" ? 120 : 48, [18, 8, 4], CREAM, 0.08);
  spray.position.set(0, 1, 2);
  group.add(spray);

  const horizon = new THREE.Mesh(
    new THREE.PlaneGeometry(32, 4),
    glowMat(GOLD, 0.06)
  );
  horizon.rotation.x = -Math.PI * 0.5;
  horizon.position.set(0, -0.5, -2);
  group.add(horizon);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, mouseX, _mouseY) => {
      accentLight.intensity = 0.4 + focus * 1.8;
      group.children.forEach((child) => {
        const mat = (child as THREE.Mesh).userData?.waveMat as THREE.ShaderMaterial | undefined;
        if (mat) mat.uniforms.uTime.value = elapsed;
      });
      spray.rotation.y = elapsed * 0.08;
      spray.position.x = (mouseX - 0.5) * 2;
      hull.position.y = 0.2 + Math.sin(elapsed * 0.9) * 0.12 * focus;
      sail.rotation.z = Math.sin(elapsed * 0.7) * 0.08;
    },
  };
}

/** 1945 — sao vàng + tia đỏ phát sáng */
function create1945Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const accentLight = new THREE.PointLight(RED, 0, 32, 2);
  accentLight.position.set(0, 2, 3);
  group.add(accentLight);

  // Nền lá cờ đỏ trải rộng phía sau ngôi sao
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 12, 1, 1),
    emissiveMat(0x8f1414, 0.96)
  );
  banner.position.set(0, 1.5, -1.4);
  group.add(banner);

  // Lễ đài Ba Đình — bục đọc Tuyên ngôn Độc lập
  const rostrum = new THREE.Mesh(
    new THREE.BoxGeometry(6.5, 1.4, 1.4),
    emissiveMat(0x3a2416, 0.95)
  );
  rostrum.position.set(0, -3.2, 1.2);
  group.add(rostrum);
  const rostrumTop = new THREE.Mesh(
    new THREE.BoxGeometry(7, 0.25, 1.7),
    emissiveMat(0x5a3a22, 0.95)
  );
  rostrumTop.position.set(0, -2.45, 1.2);
  group.add(rostrumTop);

  const star = new THREE.Mesh(
    new THREE.ExtrudeGeometry(buildStarShape(3.2, 1.4), {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
    }),
    emissiveMat(GOLD)
  );
  star.userData.spin = true;
  group.add(star);

  const rayCount = quality === "high" ? 24 : 12;
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (i / rayCount) * Math.PI * 2;
    const ray = new THREE.Mesh(
      new THREE.PlaneGeometry(0.08, 14),
      glowMat(i % 3 === 0 ? GOLD : RED, 0.12)
    );
    ray.position.set(Math.cos(angle) * 7, Math.sin(angle) * 7, -0.5);
    ray.rotation.z = angle + Math.PI * 0.5;
    ray.userData.baseOpacity = 0.12;
    group.add(ray);
  }

  const burst = createParticles(quality === "high" ? 160 : 64, [16, 16, 2], RED, 0.07);
  group.add(burst);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(4.5, 4.7, 64),
    glowMat(GOLD, 0.2)
  );
  group.add(ring);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, _mx, _my) => {
      accentLight.intensity = 0.5 + focus * 2.2;
      star.rotation.z = elapsed * 0.12;
      star.scale.setScalar(0.85 + focus * 0.2 + Math.sin(elapsed * 1.5) * 0.04 * focus);
      ring.scale.setScalar(1 + Math.sin(elapsed * 0.8) * 0.06 * focus);
      ring.material.opacity = 0.08 + focus * 0.2;
      group.children.forEach((child) => {
        if (!(child instanceof THREE.Mesh) || !child.userData.baseOpacity) return;
        const mat = child.material as THREE.MeshBasicMaterial;
        mat.opacity =
          child.userData.baseOpacity + Math.sin(elapsed * 2 + child.rotation.z * 3) * 0.04 * focus;
      });
      burst.rotation.z = -elapsed * 0.05;
    },
  };
}

/** 1954 — Điện Biên Phủ: sân khấu ánh sáng, đèn pha rọi xuống chiến trường */
function create1954Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const accentLight = new THREE.PointLight(0x6b4a2a, 0, 28, 2);
  accentLight.position.set(0, 3, 2);
  group.add(accentLight);

  // Dãy núi silhouette phía sau — nền sân khấu, được đèn pha rọi sáng
  const peaks = [
    { x: -6, h: 5.5, r: 2.8 },
    { x: -1, h: 7.5, r: 3.4 },
    { x: 4, h: 6, r: 3 },
    { x: 8, h: 4.5, r: 2.2 },
  ];
  peaks.forEach((peak, i) => {
    const mountain = new THREE.Mesh(
      new THREE.ConeGeometry(peak.r, peak.h, quality === "high" ? 8 : 6),
      emissiveMat(i === 1 ? 0x4a3828 : 0x2a2018, 0.95)
    );
    mountain.position.set(peak.x, peak.h * 0.5 - 2.5, -2.4 - i * 0.3);
    group.add(mountain);
  });

  // Lá cờ chiến thắng cắm trên nóc hầm De Castries (đỉnh trung tâm)
  const flagPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3, 8),
    emissiveMat(0x2a2018, 1)
  );
  flagPole.position.set(-1, 6, -2.6);
  group.add(flagPole);
  const victoryFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 1.25, 1, 1),
    emissiveMat(RED, 0.98)
  );
  victoryFlag.position.set(-0.02, 7, -2.55);
  group.add(victoryFlag);
  const flagStar = new THREE.Mesh(
    new THREE.ShapeGeometry(buildStarShape(0.42, 0.18)),
    emissiveMat(GOLD, 1)
  );
  flagStar.position.set(-0.02, 7, -2.5);
  group.add(flagStar);

  // Đèn pha sân khấu — chùm sáng thể tích rọi từ trần xuống nền (như phác thảo)
  const beamDefs = [
    { x: -5, tilt: 0.15, radius: 2.5 },
    { x: 0.5, tilt: 0.0, radius: 3.1 },
    { x: 5.5, tilt: -0.13, radius: 2.4 },
  ];
  const beams: THREE.Mesh[] = [];
  const pools: THREE.Mesh[] = [];
  const spots: THREE.SpotLight[] = [];
  const beamSegments = quality === "high" ? 32 : 16;

  beamDefs.forEach((def, i) => {
    // Chùm sáng: nón mở, apex ở trần, loe rộng thành vũng sáng dưới nền
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(def.radius, 11, beamSegments, 1, true),
      glowMat(GOLD, 0.05)
    );
    beam.position.set(def.x, 3.2, 0.4);
    beam.rotation.z = def.tilt;
    beam.userData.phase = i * 0.9;
    beam.userData.baseOpacity = 0.05;
    beams.push(beam);
    group.add(beam);

    // Vũng sáng vàng ấm nơi chùm sáng chạm nền
    const landX = def.x - def.tilt * 5.4;
    const pool = new THREE.Mesh(
      new THREE.CircleGeometry(def.radius * 0.95, 40),
      glowMat(GOLD, 0.2)
    );
    pool.rotation.x = -Math.PI * 0.5;
    pool.scale.y = 1.35; // kéo dài thành vệt sáng theo hành lang
    pool.position.set(landX, -2.18, 0.4);
    pool.userData.baseOpacity = 0.2;
    pools.push(pool);
    group.add(pool);

    // Đèn spotlight thật để rọi sáng núi + nền (chỉ ở chất lượng cao)
    if (quality === "high") {
      const spot = new THREE.SpotLight(0xffce8a, 0, 30, Math.PI * 0.16, 0.55, 1.2);
      spot.position.set(def.x, 6.5, 1);
      spot.target.position.set(landX, -2.5, -1);
      spot.userData.phase = i * 0.9;
      spots.push(spot);
      group.add(spot);
      group.add(spot.target);
    }
  });

  // Sóng xung kích lan trên nền (giữ nguyên hiệu ứng)
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    const ripple = new THREE.Mesh(
      new THREE.RingGeometry(1 + i * 2.5, 1.15 + i * 2.5, 48),
      glowMat(GOLD, 0.15)
    );
    ripple.rotation.x = -Math.PI * 0.5;
    ripple.position.y = -2.2;
    ripple.userData.phase = i * 1.2;
    rings.push(ripple);
    group.add(ripple);
  }

  // Bụi khói lơ lửng trong chùm sáng (giữ nguyên)
  const dust = createParticles(quality === "high" ? 140 : 56, [20, 10, 6], 0xc4a574, 0.06);
  dust.position.y = 1;
  group.add(dust);

  // Đốm sáng lấp lánh rải trên nền (mới — bám theo phác thảo)
  const glints = createParticles(quality === "high" ? 70 : 28, [16, 0.5, 7], GOLD, 0.09);
  glints.position.y = -2.08;
  group.add(glints);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, mouseX, _mouseY) => {
      accentLight.intensity = 0.3 + focus * 1.6;

      // Đèn pha nhấp nháy nhẹ theo focus, chùm sáng đảo nhẹ như đèn sân khấu
      beams.forEach((beam) => {
        const phase = beam.userData.phase as number;
        const flicker = 0.82 + Math.sin(elapsed * 3.2 + phase) * 0.18;
        (beam.material as THREE.MeshBasicMaterial).opacity =
          (beam.userData.baseOpacity as number) * (0.4 + focus * 2) * flicker;
      });
      pools.forEach((pool, i) => {
        const flicker = 0.78 + Math.sin(elapsed * 3.2 + i * 0.9) * 0.22;
        (pool.material as THREE.MeshBasicMaterial).opacity =
          (pool.userData.baseOpacity as number) * (0.35 + focus) * flicker;
      });
      spots.forEach((spot) => {
        const phase = spot.userData.phase as number;
        spot.intensity = (0.5 + focus * 2.6) * (0.82 + Math.sin(elapsed * 3.2 + phase) * 0.18);
      });

      rings.forEach((ring) => {
        const phase = ring.userData.phase as number;
        const scale = 1 + ((elapsed * 0.6 + phase) % 3) * 1.8 * focus;
        ring.scale.set(scale, scale, 1);
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 0.25 - ((elapsed * 0.6 + phase) % 3) * 0.08) * focus;
      });
      dust.position.x = (mouseX - 0.5) * 3;
      dust.position.y = 1 + Math.sin(elapsed * 1.1) * 0.5 * focus;
      glints.rotation.y = elapsed * 0.03;
      group.rotation.z = Math.sin(elapsed * 0.4) * 0.015 * focus;
    },
  };
}

/** 1972 — bầu trời đêm, đèn pha quét, vệt tên lửa */
function create1972Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const accentLight = new THREE.PointLight(0x4466aa, 0, 30, 2);
  accentLight.position.set(0, 4, 2);
  group.add(accentLight);

  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 16),
    new THREE.MeshBasicMaterial({ color: NIGHT, transparent: true, opacity: 0.95 })
  );
  sky.position.set(0, 2, -1);
  group.add(sky);

  // Pháo đài bay B-52 bị bắt trong ánh đèn phòng không
  const bomber = new THREE.Group();
  bomber.position.set(1.5, 5.2, -0.5);
  bomber.rotation.z = -0.12;
  const fuselage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.16, 5.2, 12),
    emissiveMat(0x141a26, 0.98)
  );
  fuselage.rotation.z = Math.PI * 0.5;
  bomber.add(fuselage);
  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.08, 4.6),
    emissiveMat(0x1b2333, 0.98)
  );
  wing.rotation.y = 0.32;
  bomber.add(wing);
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.9, 0.08),
    emissiveMat(0x1b2333, 0.98)
  );
  tail.position.set(-2.3, 0.4, 0);
  bomber.add(tail);
  const tailPlane = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.06, 1.8),
    emissiveMat(0x1b2333, 0.98)
  );
  tailPlane.position.set(-2.3, 0.2, 0);
  bomber.add(tailPlane);
  group.add(bomber);

  // Tên lửa SAM-2 lao lên đánh chặn (đầu sáng + đuôi lửa)
  for (let i = 0; i < (quality === "high" ? 4 : 2); i += 1) {
    const missile = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.09, 1.1, 8),
      emissiveMat(0xd8d2c4, 1)
    );
    missile.add(body);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 1.2, 8, 1, true),
      glowMat(0xffb347, 0.55)
    );
    flame.position.y = -1.1;
    flame.rotation.x = Math.PI;
    missile.add(flame);
    missile.position.set(-7 + i * 3.6, -1 + Math.random() * 1.5, 1.2);
    missile.rotation.z = -0.2 + Math.random() * 0.4;
    missile.userData.speed = 0.6 + Math.random() * 0.6;
    group.add(missile);
  }

  const beams: THREE.Mesh[] = [];
  for (let i = 0; i < (quality === "high" ? 3 : 2); i += 1) {
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(3.5, 16, 16, 1, true),
      glowMat(0xaaccff, 0.06)
    );
    beam.rotation.x = Math.PI;
    beam.position.set(-4 + i * 4, 6, 1);
    beam.userData.phase = i * 1.4;
    beams.push(beam);
    group.add(beam);
  }

  for (let i = 0; i < (quality === "high" ? 6 : 3); i += 1) {
    const trail = new THREE.Mesh(
      new THREE.PlaneGeometry(0.06, 4),
      glowMat(0xff6633, 0.4)
    );
    trail.position.set(-6 + i * 2.5, 3 + Math.random() * 2, 0.5);
    trail.rotation.z = -0.4 + Math.random() * 0.8;
    trail.userData.speed = 0.5 + Math.random() * 0.5;
    group.add(trail);
  }

  const embers = createParticles(quality === "high" ? 100 : 40, [22, 10, 4], 0xff8844, 0.07);
  group.add(embers);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, mouseX, _mouseY) => {
      accentLight.intensity = 0.2 + focus * 1.8;
      beams.forEach((beam) => {
        const phase = beam.userData.phase as number;
        beam.rotation.z = Math.sin(elapsed * 0.7 + phase) * 0.35 * focus;
        (beam.material as THREE.MeshBasicMaterial).opacity = 0.04 + focus * 0.08;
      });
      group.children.forEach((child) => {
        if (!(child instanceof THREE.Mesh) || !child.userData.speed) return;
        child.position.x += Math.sin(elapsed * child.userData.speed) * 0.02 * focus;
      });
      embers.rotation.y = elapsed * 0.08;
      group.position.x = (mouseX - 0.5) * 0.6 * focus;
    },
  };
}

/** 1975 — cầu hội ngộ + cờ + xe tăng + bình minh */
function create1975Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const accentLight = new THREE.PointLight(GOLD, 0, 34, 2);
  accentLight.position.set(0, 2, 4);
  group.add(accentLight);

  const arcA = new THREE.Mesh(
    new THREE.TorusGeometry(5, 0.06, 8, 64, Math.PI * 0.55),
    emissiveMat(GOLD, 0.85)
  );
  arcA.rotation.y = Math.PI * 0.5;
  arcA.rotation.z = Math.PI * 0.15;
  arcA.position.set(-3, 0.5, 0);
  group.add(arcA);

  const arcB = arcA.clone();
  arcB.position.x = 3;
  arcB.rotation.z = -Math.PI * 0.15;
  group.add(arcB);

  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(8, 0.15, 0.4),
    emissiveMat(0x3a3020, 0.9)
  );
  bridge.position.set(0, -0.8, 1.5);
  group.add(bridge);

  // Cổng Dinh Độc Lập — hai trụ + song sắt, nơi xe tăng tiến vào
  const gate = new THREE.Group();
  gate.position.set(0, -0.6, 2.4);
  [-2.6, 2.6].forEach((gx) => {
    const post = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 3.4, 0.5),
      emissiveMat(0x2a2620, 0.95)
    );
    post.position.set(gx, 0, 0);
    gate.add(post);
  });
  const railMat = emissiveMat(0x1f1c16, 0.9);
  for (let i = 0; i < 9; i += 1) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 6), railMat);
    bar.position.set(-2.2 + i * 0.55, 0, 0);
    gate.add(bar);
  }
  group.add(gate);

  // Xe tăng T-54 húc cổng (giữ tên `tank` cho animation)
  const tank = new THREE.Group() as unknown as THREE.Mesh;
  tank.position.set(-8, -1.2, 2);
  const tankMat = emissiveMat(0x3d4a2a, 0.96);
  const tankDark = emissiveMat(0x232a16, 0.98);

  // Thân vát nghiêng
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.6, -0.4);
  hullShape.lineTo(-2, 0.2);
  hullShape.lineTo(1.3, 0.2);
  hullShape.lineTo(1.7, -0.4);
  hullShape.closePath();
  const tankHull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hullShape, { depth: 1.5, bevelEnabled: false }),
    tankMat
  );
  tankHull.position.z = -0.75;
  tank.add(tankHull);

  // Hai dải xích
  [-0.78, 0.78].forEach((tz) => {
    const track = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.5, 0.35), tankDark);
    track.position.set(-0.15, -0.55, tz);
    tank.add(track);
  });

  // Tháp pháo tròn
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    tankMat
  );
  dome.scale.set(1, 0.6, 1);
  dome.position.set(-0.2, 0.2, 0);
  tank.add(dome);
  group.add(tank);

  // Nòng pháo (giữ tên `turret` cho animation — tiến trước thân xe)
  const turret = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 2.6, 10),
    tankDark
  );
  turret.rotation.z = Math.PI * 0.5;
  turret.position.set(-6.8, -0.7, 2);
  group.add(turret);

  const flagMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uFocus: { value: 0 } },
    vertexShader: `
      uniform float uTime;
      uniform float uFocus;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.z += sin(pos.x * 2.5 + uTime * 3.0) * 0.35 * uFocus;
        pos.y += sin(pos.x * 1.8 + uTime * 2.2) * 0.12 * uFocus;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        vec3 gold = vec3(0.79, 0.58, 0.23);
        vec3 red = vec3(0.55, 0.12, 0.12);
        vec3 col = mix(red, gold, vUv.x);
        col *= 0.7 + vUv.y * 0.5;
        gl_FragColor = vec4(col, 0.95);
      }
    `,
    side: THREE.DoubleSide,
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.2, 32, 8), flagMat);
  flag.position.set(1.5, 1.2, 1.6);
  flag.userData.flagMat = flagMat;
  group.add(flag);

  const sun = new THREE.Mesh(
    new THREE.CircleGeometry(5, 32),
    glowMat(GOLD, 0.15)
  );
  sun.position.set(4, 4, -2);
  group.add(sun);

  const sparks = createParticles(quality === "high" ? 100 : 40, [14, 8, 4], GOLD, 0.09);
  group.add(sparks);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, mouseX, _mouseY) => {
      accentLight.intensity = 0.6 + focus * 3;
      rendererExposureBoost = focus * 0.35;
      const mat = flag.userData.flagMat as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uFocus.value = focus;
      arcA.rotation.x = Math.PI * 0.5 + Math.sin(elapsed * 0.5) * 0.08 * focus;
      arcB.rotation.x = Math.PI * 0.5 - Math.sin(elapsed * 0.5) * 0.08 * focus;
      const merge = focus * 0.6;
      arcA.position.x = -3 + merge * 1.5;
      arcB.position.x = 3 - merge * 1.5;
      tank.position.x = -8 + focus * 10;
      turret.position.x = -6.8 + focus * 10;
      const sunMat = sun.material as THREE.MeshBasicMaterial;
      sun.scale.setScalar(0.8 + focus * 0.6 + Math.sin(elapsed * 0.4) * 0.05);
      sunMat.opacity = 0.08 + focus * 0.25;
      sparks.rotation.y = elapsed * 0.12;
      bridge.position.y = -0.8 + Math.sin(elapsed * 0.6) * 0.05 * focus;
      group.position.x = (mouseX - 0.5) * 0.8 * focus;
    },
  };
}

let rendererExposureBoost = 0;

export function getStoryRendererExposureBoost(): number {
  return rendererExposureBoost;
}

const BUILDERS: Record<
  StoryRoomId,
  (quality: "high" | "low") => EraGraphicRoom
> = {
  "1890": create1890Art,
  "1911": create1911Art,
  "1945": create1945Art,
  "1954": create1954Art,
  "1972": create1972Art,
  "1975": create1975Art,
};

export function createEraGraphicRoom(
  id: StoryRoomId,
  z: number,
  quality: "high" | "low"
): EraGraphicRoom {
  const room = BUILDERS[id](quality);
  room.group.position.z = z;

  const portal = new THREE.Mesh(
    new THREE.TorusGeometry(6.5, 0.05, 8, 80),
    glowMat(GOLD, 0.18)
  );
  portal.rotation.x = Math.PI * 0.5;
  portal.position.y = 0.5;
  room.group.add(portal);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(7, 8, 0.2, 48),
    new THREE.MeshStandardMaterial({
      color: 0x060c18,
      emissive: GOLD,
      emissiveIntensity: 0.08,
      metalness: 0.6,
      roughness: 0.8,
    })
  );
  plinth.position.y = -2.5;
  room.group.add(plinth);

  return room;
}

export const ERA_FOG_COLORS: Record<StoryRoomId, number> = {
  "1890": NAVY_SKY,
  "1911": 0x041828,
  "1945": 0x180808,
  "1954": 0x1a0c06,
  "1972": 0x040810,
  "1975": 0x181008,
};
