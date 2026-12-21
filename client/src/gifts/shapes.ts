import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const pi = Math.PI,
  tau = 2 * pi,
  gold = "#f7bd61",
  cream = "#fff0ce",
  ink = "#111725",
  teal = "#20e6d6",
  coral = "#ff5d48";
export type Node = T.Object3D;
export type Paint = string | T.Material;
export type XYZ = [number, number, number];
export const colors: Record<string, string> = {
  Coral: coral,
  Lagoon: "#1ac8bd",
  Gold: gold,
  Black: "#21252e",
  Silver: "#bdd2dc",
  Obsidian: "#13151c",
  Pearl: "#fcf6e7",
  "Racing red": "#bf1821",
  Red: "#b61f23",
  Cognac: "#bd6533",
  Ivory: cream,
  Ruby: "#ed1244",
  Emerald: "#00ab74",
  Sapphire: "#1f60dd",
  Amber: "#ff962b",
  Blush: "#ff9092",
  Chestnut: "#893c1c",
  Honey: "#ce7e31",
  Espresso: "#432219",
  Diamond: "#c8faff",
  Jade: "#178d7b",
  Travertine: "#d8a278",
  Slate: "#47586c",
  Navy: "#1d3961",
  "Lagos yellow": "#ffb000",
};
export function mat(color: string, metalness = 0, roughness = 0.55) {
  return new T.MeshStandardMaterial({ color, metalness, roughness });
}
export function light(color: string) {
  return new T.MeshBasicMaterial({ color });
}
export function group(p: Node, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export function mesh(
  p: Node,
  g: T.BufferGeometry,
  c: Paint,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new T.Mesh(
    g,
    typeof c === "string"
      ? mat(c, c === gold ? 0.81 : 0.04, c === gold ? 0.21 : 0.56)
      : c,
  );
  p.add(m);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function ball(
  p: Node,
  c: Paint,
  x: number,
  y: number,
  z: number,
  a: number,
  b = a,
  d = a,
) {
  const m = mesh(
    p,
    new T.SphereGeometry(1, a < 0.04 ? 7 : 20, a < 0.04 ? 5 : 14),
    c,
    x,
    y,
    z,
  );
  m.scale.set(a, b, d);
  return m;
}
export function box(
  p: Node,
  c: Paint,
  x: number,
  y: number,
  z: number,
  a: number,
  b: number,
  d: number,
  r = 0,
) {
  return mesh(
    p,
    r ? new RoundedBoxGeometry(a, b, d, 2, r) : new T.BoxGeometry(a, b, d),
    c,
    x,
    y,
    z,
  );
}
export function cyl(
  p: Node,
  c: Paint,
  x: number,
  y: number,
  z: number,
  a: number,
  h: number,
  b = a,
  n = 36,
) {
  return mesh(p, new T.CylinderGeometry(a, b, h, n), c, x, y, z);
}
export function ring(
  p: Node,
  c: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  t: number,
  flat = false,
) {
  const m = mesh(p, new T.TorusGeometry(r, t, 8, 48), c, x, y, z);
  if (flat) m.rotation.x = pi / 2;
  return m;
}
export function line(p: Node, c: Paint, r: number, ...pts: XYZ[]) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))),
      Math.max(8, pts.length * 4),
      r,
      7,
      false,
    ),
    c,
  );
}
export function tex(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  draw(a.getContext("2d")!);
  const t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
export function label(
  p: Node,
  s: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  bg = ink,
  fg = cream,
) {
  const map = tex(640, 128, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 640, 128);
    c.fillStyle = fg;
    c.textAlign = "center";
    c.font = "bold 87px Arial";
    c.fillText(s, 320, 94, 602);
  });
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
    x,
    y,
    z,
  );
}
export function free(root: Node) {
  const all = new Set<T.Material>();
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points) {
      if (o instanceof T.InstancedMesh) o.dispose();
      o.geometry.dispose();
      for (const m of [o.material].flat()) all.add(m);
    }
  });
  all.forEach((m) => {
    if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
    if (m instanceof T.MeshStandardMaterial) {
      m.normalMap?.dispose();
      m.roughnessMap?.dispose();
    }
    m.dispose();
  });
  root.removeFromParent();
}

export function instances(
  p: Node,
  geo: T.BufferGeometry,
  n: number,
  setup: (m: T.Object3D, i: number) => string,
) {
  const a = new T.InstancedMesh(
    geo,
    new T.MeshStandardMaterial({ roughness: 0.79, side: T.DoubleSide }),
    n,
  );
  const m = new T.Object3D();
  for (let i = 0; i < n; i++) {
    const color = setup(m, i);
    m.updateMatrix();
    a.setMatrixAt(i, m.matrix);
    a.setColorAt(i, new T.Color(color));
  }
  p.add(a);
  return a;
}
