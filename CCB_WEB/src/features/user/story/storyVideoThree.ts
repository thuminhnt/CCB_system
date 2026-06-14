import * as THREE from "three";
import type { EraGraphicRoom } from "./storyRoomGraphics";
import type { StoryVideoAsset } from "./storyVideoAssets";
import { loadStoryCinemagraph, syncStoryVideoPlayback } from "./storyVideoLoader";

type Disposable = THREE.BufferGeometry | THREE.Material | THREE.Texture;

function bendVideoPlane(width: number, height: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 40, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    pos.setZ(i, -Math.pow(x / (width * 0.5), 2) * 1.8);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Adds a VideoTexture plane into an era room when the cinemagraph file exists. */
export async function attachCinemagraphToRoom(
  room: EraGraphicRoom,
  asset: StoryVideoAsset,
  disposables: Disposable[]
): Promise<boolean> {
  const loaded = await loadStoryCinemagraph(asset);
  if (!loaded) return false;

  const { video, cleanup } = loaded;
  const texture = new THREE.VideoTexture(video);
  texture.colorSpace = THREE.SRGBColorSpace;
  disposables.push(texture);

  const geometry = bendVideoPlane(22, 12.5);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.75,
  });
  disposables.push(geometry, material);

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 1.15, 0.55);
  room.group.add(mesh);

  const baseTick = room.tick;
  room.tick = (elapsed, focus, mouseX, mouseY) => {
    baseTick(elapsed, focus, mouseX, mouseY);
    syncStoryVideoPlayback(video, focus > 0.22);
    material.opacity = 0.28 + focus * 0.62;
    texture.needsUpdate = true;
  };

  room.videoCleanup = cleanup;
  return true;
}

export function detachRoomCinemagraph(room: EraGraphicRoom): void {
  room.videoCleanup?.();
  room.videoCleanup = undefined;
}
