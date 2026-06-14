import * as THREE from "three";
import type { StoryRoomId } from "./storyRoomDefs";
import { STORY_ROOM_DEFS, STORY_ROOM_Z } from "./storyRoomDefs";
import {
  createEraGraphicRoom,
  ERA_FOG_COLORS,
  getStoryRendererExposureBoost,
  type EraGraphicRoom,
} from "./storyRoomGraphics";
import type { StoryVideoAsset } from "./storyVideoAssets";
import { attachCinemagraphToRoom, detachRoomCinemagraph } from "./storyVideoThree";

export type StoryJourneyCanvasApi = {
  setProgress: (progress: number) => void;
  setMouse: (x: number, y: number) => void;
  dispose: () => void;
};

export type StoryCanvasOptions = {
  maxDpr?: number;
  quality?: "high" | "low";
  videoAssets?: Partial<Record<StoryRoomId, StoryVideoAsset>>;
};

const BG_COLOR = 0x020612;
const GOLD = 0xc9933a;
const ROOM_IDS = STORY_ROOM_DEFS.map((d) => d.id);

function createCorridor(quality: "high" | "low"): THREE.Group {
  const corridor = new THREE.Group();
  const wallMat = new THREE.MeshBasicMaterial({
    color: 0x040a18,
    transparent: true,
    opacity: 0.88,
  });

  const wallGeo = new THREE.PlaneGeometry(8, 40);
  const left = new THREE.Mesh(wallGeo, wallMat);
  left.rotation.y = Math.PI * 0.5;
  left.position.set(-14, 0, -70);
  corridor.add(left);

  const right = left.clone();
  right.position.x = 14;
  corridor.add(right);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(28, 160),
    new THREE.MeshBasicMaterial({ color: 0x010409, transparent: true, opacity: 0.95 })
  );
  ceiling.rotation.x = Math.PI * 0.5;
  ceiling.position.set(0, 10, -70);
  corridor.add(ceiling);

  if (quality === "high") {
    const gridMat = new THREE.LineBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.08,
    });
    for (let z = 8; z > -140; z -= 8) {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-12, -2.35, z),
          new THREE.Vector3(12, -2.35, z),
        ]),
        gridMat
      );
      corridor.add(line);
    }
  }

  return corridor;
}

function createGuideBeacon(): THREE.Group {
  const group = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({
      color: GOLD,
      emissive: GOLD,
      emissiveIntensity: 2.4,
      metalness: 0.85,
      roughness: 0.15,
      transparent: true,
      opacity: 0.95,
    })
  );
  group.add(core);

  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(2.8, 14, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.rotation.x = Math.PI;
  beam.position.y = -7;
  group.add(beam);

  const light = new THREE.PointLight(GOLD, 2.2, 28, 2);
  light.position.set(0, 0.5, 0);
  group.add(light);

  return group;
}

function createStarField(count: number): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = -Math.random() * 160;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: 0xf0e8d8,
      size: 0.06,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
}

/** Intro — dòng sông ánh sáng từ dưới lên */
function createIntroLightRiver(count: number): THREE.Points {
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 6;
    positions[i * 3 + 1] = -8 + Math.random() * 10;
    positions[i * 3 + 2] = 4 + Math.random() * 4;
    velocities[i] = 0.4 + Math.random() * 1.2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.userData.velocities = velocities;
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: GOLD,
      size: 0.12,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
}

function mapProgressToPathT(progress: number): number {
  const introEnd = 0.1;
  if (progress <= introEnd) return 0;
  const t = (progress - introEnd) / (1 - introEnd);
  return Math.min(1, Math.max(0, t));
}

function nearestRoomIndex(cameraZ: number): number {
  let best = 0;
  let bestDist = Infinity;
  STORY_ROOM_Z.forEach((z, i) => {
    const d = Math.abs(cameraZ - z);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

export function createStoryJourneyCanvas(
  canvas: HTMLCanvasElement,
  roomIds: readonly StoryRoomId[],
  options: StoryCanvasOptions = {}
): StoryJourneyCanvasApi | null {
  if (roomIds.length < STORY_ROOM_DEFS.length) return null;

  const maxDpr = options.maxDpr ?? 2;
  const quality = options.quality ?? "high";

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_COLOR);
  const fog = new THREE.FogExp2(BG_COLOR, quality === "high" ? 0.026 : 0.036);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 240);
  camera.position.set(0, 0, 14);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: quality === "high",
    alpha: false,
    powerPreference: quality === "high" ? "high-performance" : "low-power",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const baseExposure = 1.08;

  scene.add(new THREE.AmbientLight(0x1a2438, 0.5));
  const keyLight = new THREE.DirectionalLight(0xc9933a, 0.3);
  keyLight.position.set(4, 8, 10);
  scene.add(keyLight);

  scene.add(createCorridor(quality));

  const disposables: Array<THREE.BufferGeometry | THREE.Material | THREE.Texture> = [];

  const eraRooms: EraGraphicRoom[] = roomIds.slice(0, STORY_ROOM_DEFS.length).map((id, index) =>
    createEraGraphicRoom(id, STORY_ROOM_Z[index], quality)
  );
  eraRooms.forEach((room) => scene.add(room.group));

  const videoAssets = options.videoAssets ?? {};
  roomIds.slice(0, STORY_ROOM_DEFS.length).forEach((id, index) => {
    const asset = videoAssets[id];
    if (!asset) return;
    void attachCinemagraphToRoom(eraRooms[index], asset, disposables);
  });

  const introRiver = createIntroLightRiver(quality === "high" ? 200 : 80);
  scene.add(introRiver);

  const guide = createGuideBeacon();
  scene.add(guide);

  const stars = createStarField(quality === "high" ? 480 : 180);
  scene.add(stars);

  const pathPoints = [
    new THREE.Vector3(0, 0, 14),
    ...STORY_ROOM_Z.map((z, i) => new THREE.Vector3(0, (i % 2 === 0 ? 0.3 : -0.2), z)),
  ];
  const path = new THREE.CatmullRomCurve3(pathPoints, false, "catmullrom", 0.35);

  const fogColorA = new THREE.Color(BG_COLOR);
  const fogColorB = new THREE.Color(BG_COLOR);

  let progress = 0;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;
  let raf = 0;
  let running = true;
  let lastWidth = 0;
  let lastHeight = 0;
  const clock = new THREE.Clock();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const width = Math.max(1, Math.floor(rect.width * dpr));
    const height = Math.max(1, Math.floor(rect.height * dpr));
    if (width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(1);
  };

  const updateIntroRiver = (elapsed: number, introMix: number) => {
    const geo = introRiver.geometry;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const velocities = geo.userData.velocities as Float32Array;
    for (let i = 0; i < pos.count; i += 1) {
      let y = pos.getY(i) + velocities[i] * 0.016 * introMix;
      if (y > 6) y = -8 + Math.random() * 2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(elapsed + i) * 0.002 * introMix);
    }
    pos.needsUpdate = true;
    (introRiver.material as THREE.PointsMaterial).opacity = 0.15 + introMix * 0.55;
  };

  const updateScene = (elapsed: number) => {
    mouseX += (targetMouseX - mouseX) * 0.06;
    mouseY += (targetMouseY - mouseY) * 0.06;

    const pathT = mapProgressToPathT(progress);
    const introMix = Math.max(0, 1 - pathT * 4);
    const point = path.getPoint(pathT);
    const lookAhead = path.getPoint(Math.min(1, pathT + 0.035));

    const roomIndex = nearestRoomIndex(point.z);
    const roomId = ROOM_IDS[roomIndex];
    const roomZ = STORY_ROOM_Z[roomIndex];
    const focus = Math.max(0, 1 - Math.abs(point.z - roomZ) / 18);

    let shakeX = 0;
    let shakeY = 0;
    if (roomId === "1954" && focus > 0.45) {
      shakeX = Math.sin(elapsed * 32) * 0.07 * focus;
      shakeY = Math.cos(elapsed * 28) * 0.04 * focus;
    }

    camera.fov = 52 + focus * 4 + introMix * 2;
    camera.updateProjectionMatrix();

    camera.position.set(
      point.x + (mouseX - 0.5) * 1.6 + shakeX,
      point.y + (mouseY - 0.5) * 0.9 + 0.2 + shakeY,
      point.z
    );
    camera.lookAt(
      lookAhead.x + (mouseX - 0.5) * 0.8,
      lookAhead.y + (mouseY - 0.5) * 0.4,
      lookAhead.z
    );

    guide.position.copy(point);
    guide.position.y += 1.8;
    guide.rotation.y = elapsed * 0.35;
    guide.rotation.z = Math.sin(elapsed * 0.8) * 0.12;
    guide.visible = pathT > 0.05;

    stars.rotation.y = elapsed * 0.012;
    updateIntroRiver(elapsed, introMix);

    fogColorB.set(ERA_FOG_COLORS[roomId]);
    fogColorA.lerp(fogColorB, 0.045);
    fog.color.copy(fogColorA);

    renderer.toneMappingExposure = baseExposure + getStoryRendererExposureBoost();

    eraRooms.forEach((room, index) => {
      const dist = Math.abs(camera.position.z - STORY_ROOM_Z[index]);
      const roomFocus = Math.max(0, 1 - dist / 20);
      room.group.scale.setScalar(0.86 + roomFocus * 0.16);
      room.group.visible = roomFocus > 0.02 || dist < 28;
      room.tick(elapsed, roomFocus, mouseX, mouseY);
    });
  };

  const render = () => {
    if (!running) return;
    raf = window.requestAnimationFrame(render);
    const elapsed = clock.getElapsedTime();
    resize();
    updateScene(elapsed);
    renderer.render(scene, camera);
  };

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      return;
    }
    running = true;
    clock.start();
    render();
  };

  resize();
  render();
  document.addEventListener("visibilitychange", onVisibility);

  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      disposables.push(object.geometry);
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((mat) => disposables.push(mat));
    }
    if (object instanceof THREE.Points) {
      disposables.push(object.geometry);
      disposables.push(object.material);
    }
    if (object instanceof THREE.Line) {
      disposables.push(object.geometry);
      disposables.push(object.material);
    }
  });

  return {
    setProgress: (value: number) => {
      progress = Math.min(1, Math.max(0, value));
    },
    setMouse: (x: number, y: number) => {
      targetMouseX = Math.min(1, Math.max(0, x));
      targetMouseY = Math.min(1, Math.max(0, y));
    },
    dispose: () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      eraRooms.forEach((room) => detachRoomCinemagraph(room));
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      const gl = renderer.getContext();
      const loseContext = gl.getExtension("WEBGL_lose_context");
      loseContext?.loseContext();
    },
  };
}
