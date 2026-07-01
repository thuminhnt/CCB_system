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

const SEPIA = 0x3d2e1a;
const NIGHT = 0x0a1020;

/** Nhà tranh Bắc Bộ: thân đất + mái tranh dốc hai bên + cửa */
function buildThatchHut(width: number, wallColor: number, roofColor: number): THREE.Group {
  const hut = new THREE.Group();

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(width, 1.1, width * 0.72),
    emissiveMat(wallColor, 0.95)
  );
  wall.position.y = -0.55;
  hut.add(wall);

  // Mái tranh: lăng trụ tam giác kéo dài (nóc nhọn, hai mái dốc)
  const roofLen = width * 0.78;
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-width * 0.62, 0);
  roofShape.lineTo(width * 0.62, 0);
  roofShape.lineTo(0, width * 0.6);
  roofShape.closePath();
  const roof = new THREE.Mesh(
    new THREE.ExtrudeGeometry(roofShape, { depth: roofLen, bevelEnabled: false }),
    emissiveMat(roofColor, 0.92)
  );
  roof.position.set(0, 0.02, roofLen * 0.5);
  hut.add(roof);

  // Cửa gỗ tối
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.26, 0.66, 0.06),
    emissiveMat(0x140d07, 1)
  );
  door.position.set(0, -0.72, width * 0.36 + 0.01);
  hut.add(door);

  return hut;
}

/** 1890 — làng quê sepia: nhà tranh, ao sen, luỹ tre, trăng ấm */
function create1890Art(quality: "high" | "low"): EraGraphicRoom {
  const group = new THREE.Group();
  const accentLight = new THREE.PointLight(SEPIA, 0, 28, 2);
  accentLight.position.set(0, 3, 2);
  group.add(accentLight);

  // Vầng trăng / mặt trời chiều ấm phía sau làng
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 48),
    glowMat(0xd8a04a, 0.32)
  );
  moon.position.set(2.5, 3.2, -4);
  group.add(moon);

  // Nền ruộng đồng bằng
  const field = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 12, 1, 1),
    emissiveMat(0x241a0e, 0.9)
  );
  field.rotation.x = -Math.PI * 0.5;
  field.position.set(0, -2.2, 1);
  group.add(field);

  const hutDefs = [
    { x: -4.2, z: 0.4, w: 2.6 },
    { x: 0.2, z: 0.9, w: 3 },
    { x: 4.4, z: 0.4, w: 2.4 },
  ];
  hutDefs.forEach((def, i) => {
    const hut = buildThatchHut(def.w, i === 1 ? 0x33240f : 0x2a1e12, 0x5a4326);
    hut.position.set(def.x, -0.65, def.z);
    group.add(hut);
  });

  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(5, 40),
    glowMat(0x2f5a44, 0.24)
  );
  pond.rotation.x = -Math.PI * 0.5;
  pond.position.set(0, -2.14, 3.4);
  group.add(pond);

  // Lá + hoa sen trên ao
  for (let i = 0; i < (quality === "high" ? 9 : 5); i += 1) {
    const pad = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 14),
      glowMat(0x3f7a52, 0.4)
    );
    pad.rotation.x = -Math.PI * 0.5;
    const px = (Math.random() - 0.5) * 7;
    const pz = 2 + Math.random() * 3;
    pad.position.set(px, -2.1, pz);
    group.add(pad);

    if (i % 2 === 0) {
      const bloom = new THREE.Mesh(
        new THREE.ConeGeometry(0.16, 0.34, 6),
        emissiveMat(0xe08aa0, 0.9)
      );
      bloom.position.set(px, -1.92, pz);
      group.add(bloom);
    }
  }

  // Luỹ tre: thân + đốt, cong nhẹ
  const bambooStalk = emissiveMat(0x486b2c, 0.9);
  const bambooLeaf = glowMat(0x5c8a38, 0.5);
  const clusterX = [-8.4, -7.2, 7, 8.2];
  clusterX.forEach((x, i) => {
    const h = 5 + (i % 2) * 1.2;
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.12, h, 8),
      bambooStalk
    );
    stalk.position.set(x, h * 0.5 - 2, 3.4);
    stalk.rotation.z = (x < 0 ? 1 : -1) * 0.08;
    group.add(stalk);
    const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), bambooLeaf);
    leaves.scale.set(1.4, 0.8, 1);
    leaves.position.set(x + (x < 0 ? 0.5 : -0.5), h - 2, 3.4);
    group.add(leaves);
  });

  const pollen = createParticles(quality === "high" ? 90 : 36, [14, 6, 4], CREAM, 0.05);
  pollen.position.y = 1;
  group.add(pollen);

  return {
    group,
    accentLight,
    tick: (elapsed, focus, mouseX, _mouseY) => {
      accentLight.intensity = 0.35 + focus * 1.4;
      pollen.rotation.y = elapsed * 0.04;
      pollen.position.x = (mouseX - 0.5) * 1.5;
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
  "1890": 0x1a1408,
  "1911": 0x041828,
  "1945": 0x180808,
  "1954": 0x1a0c06,
  "1972": 0x040810,
  "1975": 0x181008,
};
