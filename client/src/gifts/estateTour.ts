import { instances } from "./shapes";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  box,
  ball,
  cyl,
  label,
  light,
  group,
  free,
  ring,
  type Node,
} from "./shapes";
import { surface } from "./materials";
const stone = "#e8ded0",
  oak = "#85563c",
  pine = "#173e35",
  ink = "#202426",
  linen = "#fff5db";
export function landscape(root: Node, finish: string) {
  const drive = surface("stucco", "#988f83", 4),
    facade = surface("stucco", finish, 2),
    timber = surface("wood", oak, 2);
  box(root, drive, 0, -0.044, 4.5, 1.51, 0.045, 6.92);
  const gates: Node[] = [];
  for (const s of [-1, 1]) {
    const hinge = group(root, s * 0.84, 0, 5.8);
    gates.push(hinge);
    for (let i = 0; i < 16; i++)
      box(hinge, ink, -s * (i + 0.5) * 0.052, 0.321, 0, 0.029, 0.64, 0.035);
    for (const y of [0.04, 0.56])
      box(hinge, ink, -s * 0.42, y, 0, 0.85, 0.042, 0.047);
    box(root, facade, s * 1.87, 0.367, 5.8, 1.96, 0.779, 0.18);
    box(root, ink, s * 0.96, 0.384, 5.8, 0.24, 0.86, 0.275);
    box(root, light("#ffe4ac"), s * 0.96, 0.71, 5.95, 0.135, 0.04, 0.02);
    box(root, "#54733a", s * 2.26, -0.068, 3.59, 2.93, 0.06, 4.25);
    for (let i = 0; i < 6; i++) {
      const z = 1.7 + 0.698 * i;
      box(root, ink, s * 0.79, 0.072, z, 0.036, 0.215, 0.036);
      box(root, light("#fff0cc"), s * 0.79, 0.18, z, 0.04, 0.044, 0.04);
    }
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      cyl(root, oak, side * 1.91, 0.41, 2.39 + i * 1.39, 0.043, 0.95);
  }
  instances(root, new T.OctahedronGeometry(1), 5100, (m, i) => {
    const tree = i % 5 < 3,
      side = i % 2 ? -1 : 1,
      a = i * 2.39996,
      b = Math.acos(1 - (2 * ((i * 71) % 509)) / 509),
      r = 0.31 + 0.135 * Math.sin(i * 4);
    const n = Math.floor(i / 2);
    m.position.set(
      side * (tree ? 1.91 : 1.21) +
        r * Math.sin(a) * Math.sin(b) * (tree ? 1 : 0.72),
      (tree ? 1.04 : 0.07) + r * Math.cos(b) * (tree ? 1.38 : 0.48),
      (tree ? 2.39 + (n % 3) * 1.39 : 1.7 + (n % 6) * 0.698) +
        r * Math.cos(a) * Math.sin(b),
    );
    m.rotation.set(b, a, i);
    m.scale.set(0.052, 0.028, tree ? 0.13 : 0.082);
    return [
      "#3a5724",
      "#456326",
      "#7d8d39",
      "#28441b",
      "#85924a",
      "#607237",
      "#385526",
    ][i % 7];
  });
  for (const s of [-1, 1]) {
    const wing = group(root, s * 2.02, 0, -0.25);
    box(wing, facade, 0, 0.694, 0, 1.4, 1.49, 1.35);
    box(wing, stone, 0, 1.47, 0, 1.55, 0.085, 1.49);
    box(wing, "#354848", 0, 1.081, 0.691, 1.24, 0.52, 0.035);
    for (let i = -4; i <= 4; i++)
      box(wing, ink, i * 0.144, 1.08, 0.72, 0.012, 0.53, 0.03);
    if (s > 0) {
      for (let i = 0; i < 11; i++)
        box(wing, timber, 0, 0.033 + 0.064 * i, 0.695, 1.23, 0.058, 0.045);
      box(root, drive, 2, -0.031, 1.46, 1.43, 0.043, 2.02);
    } else {
      box(wing, "#354848", 0, 0.374, 0.698, 1.21, 0.675, 0.046);
      for (let i = 0; i < 2; i++) {
        box(wing, timber, 0, 0.13, 1 + i * 0.42, 0.77, 0.074, 0.299);
        box(wing, linen, 0, 0.18, 1 + i * 0.42, 0.74, 0.05, 0.29, 0.018);
      }
    }
  }
  return (progress: number) =>
    gates.forEach((g, i) => (g.rotation.y = (i ? -1 : 1) * 1.55 * progress));
}

function portrait(p: Node, y = 2.04) {
  box(p, ink, 0, y, -3.25, 2.75, 1.69, 0.072);
  box(p, "#dec399", 0, y, -3.2, 2.63, 1.57, 0.032);
  ball(p, "#ae5438", -0.54, y + 0.135, -3.154, 0.54, 0.54, 0.024);
  for (let j = 0; j < 7; j++)
    box(p, pine, 0.42 + j * 0.103, y, -3.141, 0.051, 1.29, 0.038).rotation.z =
      -0.38;
}
function entryTable(p: Node, wood: T.Material) {
  portrait(p);
  cyl(p, wood, 0, 0.48, -0.52, 0.313, 0.91, 0.52);
  cyl(p, stone, 0, 0.96, -0.52, 1.05, 0.095);
  cyl(p, linen, 0, 1.231, -0.52, 0.175, 0.55, 0.309);
}
function furnishRoom(p: Node, number: number, redraw: () => void) {
  const wood = surface("wood", oak, 2),
    wall = surface("stucco", number === 12 ? "#292433" : stone, 2);
  const loading = new GLTFLoader();
  // Parse each repeated chair or plant once per room and share GPU buffers.
  const props = new Map<string, Promise<T.Group>>();
  function prop(
    model: string,
    x: number,
    y: number,
    z: number,
    scale: number,
    yaw = 0,
  ) {
    let template = props.get(model);
    if (!template) {
      template = loading
        .loadAsync("/gift-assets/" + model + ".gltf")
        .then((result) => result.scene);
      props.set(model, template);
    }
    template
      .then((original) => {
        if (!p.parent) {
          if (props.delete(model)) free(original);
          return;
        }
        const scene = original.clone();
        scene.position.set(x, y, z);
        scene.scale.setScalar(scale);
        scene.rotation.y = yaw;
        p.add(scene);
        redraw();
      })
      .catch(() => {});
  }
  const outside = number === 13;
  box(p, wood, 0, -0.09, 0, 9, 0.18, 11);
  if (!outside) {
    box(p, wall, 0, 1.94, -3.46, 9, 4, 0.15);
    box(p, stone, 0, 3.88, 0, 9, 0.12, 11);
    for (const s of [-1, 1]) {
      box(p, wall, s * 4.34, 1.9, 0, 0.15, 4, 11);
      for (let i = 0; i < 12; i++)
        box(p, wood, s * (2.82 + i * 0.112), 1.91, -3.28, 0.068, 3.8, 0.13);
      box(p, light("#ffdeab"), s * 2.73, 1.91, -3.28, 0.034, 3.6, 0.07);
      box(p, light("#fff3da"), s * 1.48, 3.804, 0, 0.03, 0.024, 7);
    }
    prop("lamp", 0, 3.12, -0.53, 1.15);
    const lamp = new T.PointLight("#ffdbac", 13, 8);
    lamp.position.set(0, 2.9, -0.4);
    p.add(lamp);
    box(p, number % 2 ? pine : "#a8674b", 0, 0.014, -0.43, 5.8, 0.028, 4.69);
  } else {
    for (let i = -8; i <= 8; i++)
      box(p, ink, i * 0.5, 0.52, -2.9, 0.04, 1.05, 0.04);
    box(p, ink, 0, 1.05, -2.9, 8.2, 0.06, 0.05);
  }
  const chair = (x: number, z: number, a = 0) =>
    prop("chair", x, 0.04, z, 1.03, a);
  const art = (y = 2.04) => portrait(p, y);
  function bed(x: number, w: number) {
    box(p, wood, x, 0.24, -1.58, w, 0.43, 2.93, 0.085);
    box(p, "#ebd7ba", x, 0.915, -2.998, w + 0.12, 1.59, 0.23, 0.095);
    box(p, linen, x, 0.584, -1.54, w, 0.36, 2.76, 0.109);
    for (const i of [-1, 1])
      box(
        p,
        linen,
        x + i * w * 0.24,
        0.887,
        -2.564,
        w * 0.43,
        0.25,
        0.62,
        0.114,
      ).rotation.x = 0.214;
    box(
      p,
      number === 5 ? pine : "#b57858",
      x,
      0.777,
      -0.831,
      w + 0.045,
      0.118,
      1.22,
      0.055,
    );
  }
  function cupboards(x: number, n: number) {
    for (let j = 0; j < n; j++) {
      const offset = x + j * 0.91;
      box(p, wood, offset, 0.52, -2.74, 0.89, 1, 0.93);
      box(p, ink, offset, 0.83, -2.26, 0.36, 0.032, 0.035);
    }
    box(
      p,
      stone,
      x + 0.455 * (n - 1),
      1.061,
      -2.74,
      n * 0.91 + 0.09,
      0.092,
      1.11,
    );
  }
  switch (number) {
    case 1:
      entryTable(p, wood);
      prop("fern", 0, 1.43, -0.49, 0.68);
      break;
    case 2:
    case 13:
      if (!outside) art();
      prop("sofa", 0, 0.05, -2.09, 1.67);
      chair(-2.07, 0.145, 1.02);
      chair(2.07, 0.145, -1.02);
      cyl(p, wood, 0, 0.29, -0.28, 0.91, 0.5);
      cyl(p, stone, 0, 0.55, -0.28, 0.94, 0.084);
      break;
    case 3:
      art();
      prop("table", 0, 0.04, -0.64, 1.38);
      for (const s of [-1, 1]) {
        chair(s * 1.96, -0.63, -s * 1.57);
        chair(s * 0.75, -2.04);
        chair(s * 0.75, 0.816, Math.PI);
      }
      break;
    case 4:
      cupboards(-3.19, 8);
      box(p, ink, 0, 2.39, -2.874, 1.15, 1.14, 0.63);
      box(p, ink, 0, 1.13, -2.62, 1.4, 0.044, 0.74);
      box(p, wood, 0, 0.58, -0.23, 3.43, 1.12, 1.29);
      box(p, stone, 0, 1.18, -0.23, 3.77, 0.11, 1.54);
      for (const x of [-1, 0, 1]) cyl(p, ink, x, 0.46, 1.02, 0.25, 0.83);
      break;
    case 5:
    case 6:
    case 7:
      art(2.63);
      if (number === 7) {
        bed(-1.41, 1.62);
        bed(1.41, 1.62);
      } else bed(0, number === 5 ? 2.95 : 2.35);
      for (const s of [-1, 1]) {
        cyl(p, wood, s * 2.57, 0.34, -2.35, 0.34, 0.68);
        cyl(p, light("#ffdb93"), s * 2.57, 1.03, -2.35, 0.19, 0.55, 0.25);
      }
      break;
    case 8:
    case 9:
      cupboards(-2.29, 6);
      for (const s of [-1, 1]) {
        cyl(p, linen, s * 1.31, 1.19, -2.6, 0.42, 0.21, 0.315);
        ring(p, oak, s * 1.31, 2.25, -3.28, 0.674, 0.053);
        ball(p, "#9fb6ba", s * 1.31, 2.25, -3.27, 0.65, 0.65, 0.025);
      }
      if (number === 9) {
        ball(p, linen, -0.42, 0.45, 0.41, 1.47, 0.6, 0.837);
        ball(p, "#77bdb7", -0.42, 0.828, 0.41, 1.071, 0.153, 0.563);
      } else
        box(
          p,
          new T.MeshPhysicalMaterial({
            transparent: true,
            opacity: 0.35,
            color: "#91cee6",
          }),
          2.26,
          1.49,
          0.36,
          1.5,
          2.93,
          0.042,
        );
      break;
    case 10:
      for (let i = -2; i <= 2; i++) {
        box(p, wood, i * 1.32, 1.76, -2.7, 0.072, 3.52, 1.11);
        box(p, wood, i * 1.32, 2.97, -2.7, 1.32, 0.085, 1.1);
      }
      for (let i = 0; i < 25; i++) {
        box(
          p,
          [ink, stone, pine, "#965437"][i % 4],
          2.4 - i * 0.199,
          1.94,
          -2.69,
          0.133,
          1.49,
          0.739,
          0.061,
        );
      }
      cupboards(-0.91, 3);
      break;
    case 11:
      art();
      prop("desk", 0, 0.03, -0.416, 1.37);
      chair(0, 0.769, Math.PI);
      box(p, ink, 0, 1.56, -0.67, 1.26, 0.73, 0.075);
      box(p, "#465b68", 0, 1.56, -0.622, 1.2, 0.653, 0.041);
      break;
    case 12:
      box(p, ink, 0, 2, -3.18, 5.08, 2.63, 0.174);
      label(p, "MOYIN", 0, 2, -3.069, 4.88, 2.48, "#172635", "#ffecd1");
      for (let i = -1; i <= 1; i++) chair(i * 1.24, 0.09, Math.PI);
  }
  if (!outside) prop("fern", -3.52, 0, -1.63, 1.44);
  p.traverse((o) => {
    if (o instanceof T.Mesh) o.material.userData.onReady = redraw;
  });
}

export function estateTour(base: Node, redraw: () => void) {
  const gates = landscape(base, base.userData.finish);
  const door = base.getObjectByName("frontDoor")!;
  // Match the full-scale foyer through the exterior doorway.
  const entry = group(base, 0, 0.066, -0.277);
  entry.scale.setScalar(0.123);
  entryTable(entry, surface("wood", oak, 2));
  box(entry, stone, 0, 2, -3.45, 5.2, 4, 0.12);
  box(entry, pine, 0, 0.018, -0.32, 3.2, 0.028, 4.85);
  const interior = group(base.parent!);
  let current = -1;
  return (
    camera: T.PerspectiveCamera,
    stop: number,
    f: number,
    spin: number,
    tilt: number,
    zoom: number,
    x: number,
    travel: number,
  ) => {
    if (current !== stop) {
      for (const c of [...interior.children]) free(c);
      if (stop > 0) furnishRoom(group(interior), stop, redraw);
      current = stop;
    }
    base.visible = stop === 0;
    interior.visible = !base.visible;
    const narrow = camera.aspect < 0.8;
    const eased = T.MathUtils.smoothstep(f, 0, 1);
    camera.fov = (stop === 0 ? (narrow ? 65 : 46) : narrow ? 81 : 56) / zoom;
    camera.updateProjectionMatrix();
    if (stop === 0) {
      base.rotation.y = 0;
      gates(T.MathUtils.smoothstep(f, 0.035, 0.238));
      door.rotation.y = 1.55 * T.MathUtils.smoothstep(f, 0.72, 0.957);
      const z = 8.15 - 8.039 * eased;
      const threshold = T.MathUtils.smoothstep(f, 0.72, 1);
      camera.position.set(
        0.45 * Math.sin(eased * Math.PI) * (1 - threshold),
        0.47 + 0.85 * (1 - eased) ** 3 - 0.211 * threshold,
        z,
      );
      camera.lookAt(0, 0.46 - 0.31 * threshold, z - 3);
    } else {
      camera.position.set(
        0.35 * Math.sin(eased * pi2),
        1.56,
        3.91 - 0.92 * eased,
      );
      camera.lookAt(0, 1.38, -1.09);
    }
    camera.position.x += x * (stop ? 0.78 : 0.35);
    camera.position.z += travel * (stop ? 0.67 : 0.32);
    camera.rotateY(-spin);
    camera.rotateX(-tilt);
  };
}
const pi2 = Math.PI * 2;
