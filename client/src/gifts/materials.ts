import * as T from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { free } from "./shapes";

const folder = "/gift-assets/";
export function surface(
  name: "fleece" | "sand" | "hide" | "wood" | "stucco",
  color: string,
  repeat = 1,
  roughness = 0.81,
) {
  const material = new T.MeshStandardMaterial({ color, roughness });
  const loader = new T.TextureLoader();
  let disposed = false;
  material.addEventListener("dispose", () => {
    disposed = true;
  });

  for (const slot of ["map", "normalMap"] as const) {
    const texture = loader.load(
      folder + name + (slot === "map" ? "-color" : "-normal") + ".webp",
      (loaded) => {
        if (disposed) {
          loaded.dispose();
          return;
        }
        material[slot] = loaded;
        material.needsUpdate = true;
        material.userData.onReady?.();
      },
    );
    if (slot === "map") texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(repeat, repeat);
  }
  material.normalScale.setScalar(name === "fleece" ? 1.3 : 0.65);
  return material;
}
export function lighting(
  scene: T.Scene,
  fallback: T.Texture,
  redraw: () => void,
) {
  const cache = new Map<string, T.DataTexture>();
  let active = "",
    disposed = false;
  return {
    set(kind: string) {
      active = ["amg", "bear", "drum", "garri"].includes(kind)
        ? "studio"
        : ["house", "island", "goat"].includes(kind)
          ? "field"
          : "";
      const key = active;
      const current = cache.get(key);
      scene.environment = current?.image?.data ? current : fallback;
      if (!key || current) return;
      const texture = new HDRLoader().load(
        folder + key + ".hdr",
        (t) => {
          if (disposed) {
            t.dispose();
            return;
          }
          t.mapping = T.EquirectangularReflectionMapping;
          if (active === key) {
            scene.environment = t;
            redraw();
          }
        },
        undefined,
        () => cache.delete(key),
      );
      cache.set(key, texture);
    },
    dispose() {
      disposed = true;
      cache.forEach((t) => t.dispose());
      cache.clear();
    },
  };
}
export function carvedBowls(
  root: T.Object3D,
  valid: () => boolean,
  redraw: () => void,
) {
  const dishes: T.Object3D[] = [];
  root.traverse((o) => {
    if (o.name === "dish-shell") dishes.push(o);
  });
  new GLTFLoader().load(
    folder + "bowl.gltf",
    ({ scene }) => {
      if (!valid()) {
        free(scene);
        return;
      }
      scene.scale.set(6.65, 7, 6.65);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true;
      });
      dishes.forEach((group, i) => {
        for (const child of [...group.children]) free(child);
        group.add(i ? scene.clone() : scene);
      });
      redraw();
    },
    undefined,
    () => {
      /* Keep the original bowls on a failed request. */
    },
  );
}
