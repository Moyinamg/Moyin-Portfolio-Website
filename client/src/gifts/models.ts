import * as T from "three";
import { coupe } from "./coupe";
import {
  ball,
  box,
  cyl,
  ring,
  mesh,
  group,
  line,
  mat,
  light,
  label,
  tex,
  colors,
  ink,
  cream,
  teal,
  coral,
  pi,
  tau,
  gold,
  type Node,
  type XYZ,
} from "./shapes";
import { kinds, type Parcel } from "@shared/gifts";
type Motion = (t: number, u: number, open: boolean) => void;
const sin = Math.sin,
  cos = Math.cos,
  root = "#724229",
  leaf = "#237154",
  snow = "#fff6ea",
  black = "#1b1410";
function gem(p: Node, x: number, y: number, z: number, c: string, r: number) {
  return mesh(p, new T.OctahedronGeometry(r), mat(c, 0.51, 0.096), x, y, z);
}
function bloom(p: Node, x: number, y: number, z: number, c: string, r: number) {
  const b = group(p, x, y, z);
  b.scale.setScalar(r);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      h = group(b);
    h.rotation.y = a;
    ball(h, c, 0, 0.03 * i, 0.37 - i * 0.028, 0.36, 0.34, 0.105).rotation.x =
      -0.61 + i * 0.048;
  }
  ball(b, gold, 0, 0.35, 0, 0.15);
  return b;
}
function palm(p: Node, x: number, z: number, h: number) {
  const base = group(p, x, 0, z);
  cyl(base, root, 0, h / 2, 0, 0.038, h, 0.082).rotation.z = 0.1;
  for (let i = 0; i < 9; i++) {
    const arm = group(base, -0.05 * h, h, 0);
    arm.rotation.y = i * 2.4;
    ball(
      arm,
      i % 2 ? leaf : "#689044",
      0,
      0.12 * sin(i * 3),
      0.31,
      0.107,
      0.033,
      0.48,
    ).rotation.x = 0.39 * sin(i * 2);
  }
}
function animal(p: Node, o: Parcel) {
  const bear = o.kind === "bear",
    lion = o.kind === "lion",
    goat = o.kind === "goat",
    horse = o.kind === "horse";
  const fur = bear
    ? "#bc7c49"
    : lion
      ? "#d6994b"
      : goat
        ? colors[o.finish]
        : snow;
  const body = group(p),
    head = group(body, 0, bear ? 1.82 : 1.66, bear ? 0.04 : 1.07);
  const limbs: Node[] = [];
  ball(
    body,
    fur,
    0,
    1,
    0,
    bear ? 0.66 : 0.46,
    bear ? 0.77 : 0.48,
    bear ? 0.55 : 1.03,
  );
  if (bear) {
    ball(body, "#edc496", 0, 0.92, 0.255, 0.483, 0.553, 0.322);
    cyl(body, colors[o.finish], 0, 1.415, 0, 0.586, 0.136, 0.592);
    for (const s of [-1, 1])
      ball(
        body,
        colors[o.finish],
        0.14 * s,
        1.403,
        0.604,
        0.17,
        0.115,
        0.062,
      ).rotation.z = s * 0.31;
    gem(body, 0, 1.4, 0.68, gold, 0.093);
    const tufts = new T.InstancedMesh(
      new T.SphereGeometry(1, 5, 4),
      mat(fur),
      1400,
    );
    head.add(tufts);
    tufts.count = 0;
    const tuft = new T.Object3D();
    for (let i = 0; i < 1400; i++) {
      const a = i * 2.4,
        v = 1 - i / 700,
        k = Math.sqrt(1 - v * v),
        x = k * cos(a),
        z = k * sin(a);
      if (z > 0.69 && v < 0.34) continue;
      tuft.position.set(0.77 * x, 0.68 * v, 0.629 * z);
      tuft.lookAt(x, v, z);
      tuft.scale.set(0.018, 0.013, 0.053);
      tuft.updateMatrix();
      tufts.setMatrixAt(tufts.count++, tuft.matrix);
    }
  } else {
    ball(body, fur, 0, 1.365, 0.768, 0.377, 0.672, 0.384).rotation.x = 0.49;
    line(
      body,
      horse ? black : fur,
      0.047,
      [0, 1.25, -0.79],
      [0.12, 1, -1.3],
      [0.08, 0.46, -1.37],
    );
    ball(body, horse ? black : fur, 0.07, 0.485, -1.36, 0.084, 0.25, 0.084);
    if (horse) {
      ball(body, colors[o.finish], 0, 1.417, -0.18, 0.5, 0.1, 0.464);
      for (let i = 0; i < 12; i++)
        ball(
          body,
          "#d6bfa8",
          0,
          1.3 + i * 0.054,
          0.366 + i * 0.035,
          0.122,
          0.208,
          0.134,
        );
    }
    if (lion)
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4;
        ball(
          head,
          colors[o.finish],
          0.798 * cos(a),
          0.701 * sin(a),
          -0.081,
          0.222,
          0.338,
          0.342,
        ).rotation.z = a - pi / 2;
      }
  }
  const sHead = bear ? 1 : horse ? 0.49 : 0.61;
  head.scale.setScalar(sHead);
  ball(head, fur, 0, 0, 0, horse ? 0.532 : 0.78, horse ? 0.85 : 0.68, 0.64);
  if (horse) {
    head.rotation.x = 0.23;
    for (const s of [-1, 1]) {
      ball(head, black, s * 0.223, -0.365, 1.09, 0.048, 0.082, 0.035);
      line(
        head,
        colors[o.finish],
        0.027,
        [s * 0.481, 0.247, 0.19],
        [s * 0.432, -0.225, 0.75],
        [s * 0.32, -0.413, 1.01],
      );
    }
  }
  if (lion)
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        line(
          head,
          cream,
          0.006,
          [s * 0.19, -0.16 - 0.04 * i, 0.802],
          [s * 0.67, -0.178 - 0.106 * i, 0.904],
        );

  for (const s of [-1, 1]) {
    ball(
      head,
      fur,
      s * (horse ? 0.32 : 0.56),
      horse ? 0.863 : 0.485,
      0,
      horse ? 0.153 : 0.244,
      bear ? 0.25 : 0.35,
      0.17,
    ).rotation.z = -s * 0.34;
    ball(
      head,
      "#ab745b",
      s * (horse ? 0.32 : 0.56),
      horse ? 0.883 : 0.495,
      0.112,
      horse ? 0.091 : 0.156,
      0.162,
      0.073,
    );
    ball(head, black, s * 0.272, 0.035, 0.604, 0.065, 0.083, 0.062);
    ball(head, snow, s * 0.273 - 0.016, 0.058, 0.658, 0.019);
    if (goat)
      line(
        head,
        cream,
        0.058,
        [s * 0.3, 0.47, 0],
        [s * 0.42, 0.92, -0.16],
        [s * 0.38, 1.28, -0.64],
      );
    for (const front of [-1, 1]) {
      const leg = group(
        body,
        s * (bear ? 0.575 : 0.3),
        bear ? (front === 1 ? 1.25 : 0.41) : 1.04,
        bear ? (front === 1 ? 0.039 : 0.35) : front * 0.656,
      );
      limbs.push(leg);
      if (bear) {
        ball(
          leg,
          fur,
          0,
          -0.214,
          0.19,
          0.25,
          front === 1 ? 0.49 : 0.29,
          0.325,
        ).rotation.x = -0.58;
        ball(leg, "#fed7b8", 0, -0.328, 0.44, 0.169, 0.158, 0.126);
      } else {
        ball(leg, fur, 0, -0.185, 0, 0.161, 0.399, 0.172);
        cyl(leg, fur, 0, -0.711, 0, 0.091, 0.52, 0.075);
        cyl(
          leg,
          horse || goat ? black : fur,
          0,
          -0.964,
          0.026,
          0.086,
          0.124,
          0.122,
        );
      }
    }
  }
  ball(
    head,
    bear ? "#f4cf9e" : cream,
    0,
    -0.208,
    0.647,
    0.381,
    horse ? 0.474 : 0.27,
    horse ? 0.54 : 0.202,
  );
  ball(head, black, 0, -0.125, horse ? 1.109 : 0.838, 0.142, 0.084, 0.073);
  if (goat) {
    cyl(head, fur, 0, -0.63, 0.587, 0.135, 0.419, 0.032);
    if (o.name) label(body, o.name, 0, 1.185, 1.25, 0.64, 0.15);
  }
  if (bear || lion)
    line(
      head,
      black,
      0.012,
      [-0.134, -0.299, 0.841],
      [0, -0.337, 0.846],
      [0.134, -0.299, 0.841],
    );
  return (t: number, u: number) => {
    const w = sin(u * pi);
    body.rotation.y = bear ? 0 : lion ? -0.26 : -0.67;
    head.rotation.z = (goat ? 0.35 : 0.14) * w + 0.038 * sin(t * 1.6);
    body.position.y = horse
      ? 0.22 * Math.abs(sin(23 * u)) * w
      : 0.027 * sin(t * 1.8);
    body.position.z = lion ? -1.3 * (u > 0 ? (1 - u) ** 3 : 0) : 0;
    limbs.forEach((leg, i) => {
      if (bear && i % 2) leg.rotation.y = (i < 2 ? 1 : -1) * w * 1.19;
      if (!bear)
        leg.rotation.x =
          sin(26 * u + (i === 1 || i === 2 ? pi : 0)) *
          (horse ? 0.79 : 0.37) *
          w;
    });
  };
}
export function model(p: Node, o: Parcel): Motion {
  const id = o.kind,
    c = colors[o.finish] || gold,
    parts: Node[] = [];
  if (id === "amg") return coupe(p, o);
  if (["bear", "horse", "lion", "goat"].includes(id)) return animal(p, o);
  if (id === "butterfly") {
    const b = group(p, 0, 1.32);
    ball(b, gold, 0, 0, 0, 0.071, 0.51, 0.088);
    for (const s of [-1, 1]) {
      line(
        b,
        gold,
        0.011,
        [0, 0.341, 0],
        [0.06 * s, 0.67, 0],
        [0.209 * s, 0.836, 0],
      );
      const wing = group(b);
      parts.push(wing);
      for (const upper of [true, false]) {
        const u = upper ? 1 : -1;
        const shape = new T.Shape();
        shape.moveTo(0, 0);
        shape.bezierCurveTo(0.31, 0.72, 1.6, 1.27, 1.37, 0.735);
        shape.bezierCurveTo(1.29, 0.18, 0.94, -0.357, 0, 0);
        const f = group(wing);
        f.scale.set(s * (upper ? 1 : 0.741), u * (upper ? 1 : 0.81), 1);
        mesh(
          f,
          new T.ExtrudeGeometry(shape, {
            depth: 0.016,
            bevelSize: 0.018,
            bevelThickness: 0.016,
            bevelSegments: 2,
          }),
          mat(gold, 0.78, 0.26),
        );
        for (let j = 1; j <= 6; j++) {
          const a = j * 0.116;
          line(
            f,
            c,
            0.012,
            [0, 0, 0.04],
            [0.49, 0.38 * a, 0.04],
            [1.11 + 0.27 * a, a, 0.04],
          );
          ball(f, c, 1.091 + 0.225 * a, a, 0.055, 0.045, 0.029, 0.017);
        }
      }
    }
    return (t, u) => {
      b.position.y = 1.31 + 0.115 * sin(t * 2) + 0.67 * sin(pi * u);
      b.position.x = 0.59 * sin(tau * u);
      parts.forEach(
        (a, i) =>
          (a.rotation.y = (i ? 1 : -1) * (0.44 + 0.49 * sin(t * 5 + u * 23))),
      );
    };
  }
  if (id === "crown") {
    for (const y of [0.15, 0.33, 0.53]) ring(p, gold, 0, y, 0, 1, 0.06, true);
    cyl(p, mat(gold, 0.96, 0.25), 0, 0.338, 0, 1, 0.37, 1, 72);
    for (let i = 0; i < 12; i++) {
      const a = group(p);
      a.rotation.y = (i * pi) / 6;
      line(
        a,
        gold,
        0.041,
        [-0.266, 0.52, 0.955],
        [0, i % 2 ? 1.16 : 1.52, 1.18],
        [0.266, 0.52, 0.955],
      );
      gem(a, 0, 0.35, 1, c, 0.134);
      gem(a, 0, i % 2 ? 1.16 : 1.52, 1.18, c, 0.115);
      for (let j = -2; j < 3; j++)
        ball(a, cream, j * 0.088, 0.555, 1 - j * j * 0.006, 0.035);
    }
    return (t, u) => {
      p.position.y = 0.38 * sin(pi * u);
      p.rotation.y = u * tau;
    };
  }
  if (id === "necklace") {
    box(p, ink, 0, 0.18, 0, 2.36, 0.36, 1.63, 0.12);
    box(p, gold, 0, 0.312, 0, 2.36, 0.03, 1.63);
    const lid = group(p, 0, 0.36, -0.8);
    box(lid, ink, 0, 0.116, 0.811, 2.36, 0.235, 1.63, 0.103);
    box(lid, "#302037", 0, 0.032, 0.818, 2.14, 0.151, 1.43, 0.064);
    for (let i = -18; i <= 18; i++) {
      const x = i * 0.052;
      gem(lid, x, -0.042, 0.23 + x * x * 1.14, i % 4 ? snow : c, 0.061);
    }
    gem(lid, 0, -0.076, 0.156, c, 0.157);
    return (t, u) => {
      lid.rotation.x = (u > 0 ? Math.min(1, u * 2.2) : 1) * -1.69;
    };
  }
  if (id === "flowers" || id === "garden") {
    const garden = id === "garden";
    if (garden) cyl(p, leaf, 0, 0.153, 0, 1.48, 0.295, 1.39);
    else {
      cyl(p, cream, 0, 0.625, 0, 0.56, 1.223, 0.145);
      cyl(p, gold, 0, 0.54, 0, 0.38, 0.1, 0.37);
    }
    for (let i = 0; i < (garden ? 26 : 16); i++) {
      const d = Math.sqrt(i) * (garden ? 0.27 : 0.19),
        x = cos(2.4 * i) * d,
        z = sin(2.4 * i) * d,
        y = garden ? 0.76 + 0.5 * sin(i * 42) ** 2 : 2.18 - d * 0.67;
      line(p, leaf, 0.022, [garden ? x : 0, 0.31, garden ? z : 0], [x, y, z]);
      ball(p, leaf, x + 0.09, y - 0.187, z, 0.209, 0.075, 0.091).rotation.z =
        0.64;
      parts.push(bloom(p, x, y, z, i % 5 ? c : cream, garden ? 0.344 : 0.48));
    }
    return (t, u) =>
      parts.forEach((a, i) => {
        a.rotation.z = 0.143 * sin(t + i);
        a.scale.setScalar(
          (garden ? 0.344 : 0.48) *
            (u ? Math.max(0.01, Math.min(1, u * 3 - i * 0.068)) : 1),
        );
      });
  }
  if (id === "island" || id === "house") {
    const island = id === "island";
    cyl(p, "#119caa", 0, 0.084, 0, 1.82, 0.166, 1.77);
    cyl(p, "#edd192", 0, 0.21, 0, 1.46, 0.134, 1.66);
    const roof = group(p);
    if (island) {
      for (const [x, z, h] of [
        [-0.76, -0.18, 1.92],
        [0.54, -0.47, 1.67],
        [0.93, 0.36, 1.07],
      ])
        palm(p, x, z, h);
      for (const x of [-0.65, 0.25]) {
        cyl(p, cream, x, 0.573, 0.757, 0.018, 0.67);
        cyl(p, c, x, 0.99, 0.757, 0.018, 0.211, 0.4, 12);
        box(p, cream, x, 0.37, 1, 0.246, 0.14, 0.47, 0.03);
      }
      for (let j = 0; j < 5; j++)
        ring(p, cream, 0, 0.174, 0, 1.69 + j * 0.024, 0.006, true);
    } else {
      for (let i = 0; i < 2; i++) {
        const level = group(
          i ? roof : p,
          i ? 0.19 : -0.22,
          0.29 + i * 0.76,
          -0.25,
        );
        box(level, c, 0, 0.369, 0, 2, 0.75, 1.25);
        box(
          level,
          mat("#385667", 0.5, 0.11),
          0,
          0.36,
          0.636,
          1.78,
          0.644,
          0.05,
        );
        for (let j = -2; j <= 2; j++)
          box(level, ink, j * 0.44, 0.36, 0.667, 0.024, 0.64, 0.066);
        box(level, cream, 0, 0.76, 0, 2.34, 0.09, 1.53);
        box(level, light("#ffc36a"), 0, 0.69, 0.678, 1.76, 0.019, 0.02);
      }
      palm(p, -1.21, 0.43, 1.24);
      box(p, "#3de7e2", 0.14, 0.317, 0.878, 1.2, 0.068, 0.528);
    }
    return (t, u) => {
      p.rotation.y = tau * u;
      roof.position.y = 0.535 * sin(pi * u);
    };
  }
  if (id === "earth") {
    const globe = group(p, 0, 1.39);
    const map = new T.TextureLoader().load("/gift-earth.webp");
    map.colorSpace = T.SRGBColorSpace;
    mesh(
      globe,
      new T.SphereGeometry(1.12, 64, 40),
      new T.MeshStandardMaterial({ map }),
    );
    const clouds = group(globe);
    for (let i = 0; i < 70; i++) {
      const b = group(clouds);
      b.rotation.set(1.13 * sin(i * 1.715), i * 2.4, 0, "YXZ");
      ball(
        b,
        new T.MeshBasicMaterial({
          color: snow,
          opacity: 0.33,
          transparent: true,
        }),
        0,
        0,
        1.12,
        0.129 + 0.088 * sin(i),
        0.019,
        0.032,
      );
    }
    ring(globe, c, 0, 0, 0, 1.39, 0.017).rotation.x = 1.27;
    return (t, u) => {
      globe.rotation.y = t * 0.16 + u * tau;
      clouds.rotation.y = t * 0.068;
    };
  }
  if (id === "peacock" || id === "fan") {
    const bird = id === "peacock",
      h = bird ? 1 : 1.38;
    for (let i = -12; i <= 12; i++) {
      const f = group(p, 0, bird ? 0.57 : 0.58, -0.17 + i * 0.008);
      parts.push(f);
      box(f, gold, 0, h * 0.81, 0, 0.027, h * 1.61, 0.025);
      ball(f, c, 0, h * 1.13, 0, 0.149, 0.739, 0.035);
      if (bird) {
        for (let j = 0; j < 3; j++)
          ball(
            f,
            [gold, teal, ink][j],
            0,
            1.61,
            0.05 + j * 0.016,
            0.106 - j * 0.028,
            0.162 - j * 0.044,
            0.02,
          );
      } else ball(f, gold, 0, 1.994, 0.039, 0.037);
    }
    if (bird) {
      ball(p, "#10478a", 0, 0.59, 0.149, 0.351, 0.52, 0.31);
      ball(p, "#115ebe", 0, 1.12, 0.275, 0.147, 0.453, 0.138);
      ball(p, c, 0, 1.55, 0.314, 0.19);
      for (const i of [-1, 1]) ball(p, ink, i * 0.096, 1.603, 0.48, 0.031);
      cyl(p, gold, 0, 1.5, 0.567, 0.003, 0.234, 0.096).rotation.x = pi / 2;
      for (const x of [-0.21, 0.21]) cyl(p, gold, x, 0.184, 0.14, 0.029, 0.36);
    } else cyl(p, root, 0, 0.34, 0, 0.064, 0.64);
    return (t, u) => {
      parts.forEach(
        (a, i) =>
          (a.rotation.z =
            (i - 12) *
            (bird ? 0.125 : 0.098) *
            (u ? Math.min(1, 0.12 + 2 * u) : 1)),
      );
      p.rotation.y = bird ? 0 : sin(19 * u) * 0.52;
    };
  }
  if (id === "jet") {
    const runway = group(p);
    box(runway, "#373846", 0, 0.06, 0, 1.45, 0.08, 4.5);
    for (let i = -4; i <= 4; i++) {
      box(runway, cream, 0, 0.104, i * 0.49, 0.06, 0.01, 0.21);
      for (const s of [-1, 1])
        ball(runway, light(gold), s * 0.69, 0.119, i * 0.49, 0.023);
    }
    runway.rotation.y = -0.735;
    const jet = group(p, 0, 0.847);
    jet.rotation.y = -0.735;
    ball(jet, snow, 0, 0, 0, 0.286, 0.316, 2.18);
    ball(jet, c, 0, 0.113, 1.828, 0.175, 0.124, 0.193);
    for (const s of [-1, 1]) {
      box(
        jet,
        snow,
        s * 1.05,
        -0.06,
        -0.28,
        2.37,
        0.074,
        0.49,
        0.035,
      ).rotation.y = s * 0.38;
      box(jet, c, s * 0.436, 0.15, -1.69, 1.01, 0.068, 0.29).rotation.y =
        s * 0.426;
      cyl(jet, snow, s * 0.407, 0.09, -0.987, 0.165, 0.674, 0.157).rotation.x =
        pi / 2;
      ball(jet, ink, s * 0.407, 0.09, -0.652, 0.131, 0.131, 0.014);
      for (let j = 0; j < 8; j++) {
        ball(jet, ink, s * 0.275, 0.071, j * 0.237 - 0.64, 0.027, 0.052, 0.065);
      }
    }
    box(jet, c, 0, 0.361, -1.724, 0.092, 0.855, 0.34, 0.04).rotation.x = -0.44;
    return (t, u) => {
      jet.position.y = 0.59 + sin(u * pi) * 1.142;
      runway.position.z = -1.2 * sin(pi * u);
      runway.position.x = 1.1 * sin(pi * u);
      jet.rotation.x = -0.32 * sin(pi * u);
    };
  }
  if (id === "fish") {
    cyl(
      p,
      new T.MeshPhysicalMaterial({
        transparent: true,
        opacity: 0.23,
        color: teal,
        roughness: 0.11,
        depthWrite: false,
      }),
      0,
      1.14,
      0,
      1.28,
      2.15,
    );
    for (const y of [0.11, 2.21]) ring(p, gold, 0, y, 0, 1.29, 0.048, true);
    for (let i = 0; i < 44; i++)
      ball(
        p,
        i % 3 ? cream : root,
        sin(i * 7) * cos(i) * 1.11,
        0.135,
        sin(i) * 1.03,
        0.149,
        0.113,
        0.167,
      );
    for (let i = 0; i < 9; i++) {
      const f = group(p);
      parts.push(f);
      ball(f, c, 0, 0, 0, 0.091, 0.136, 0.264);
      cyl(f, c, 0, 0, -0.287, 0.02, 0.164, 0.128, 3).rotation.x = pi / 2;
      for (const s of [-1, 1]) ball(f, ink, s * 0.063, 0.032, 0.14, 0.021);
    }
    return (t, u) =>
      parts.forEach((f, i) => {
        let a = t * 0.49 + i * 2.4 + u * tau;
        f.position.set(
          0.869 * sin(a),
          0.656 + i * 0.138 + 0.198 * sin(a * 2),
          0.881 * cos(a),
        );
        f.rotation.y = a + pi / 2;
      });
  }
  if (id === "fireworks") {
    label(p, o.name || "MOYIN", 0, 0.33, 0, 1.74, 0.36, ink, c);
    for (let i = 0; i < 3; i++) {
      const a = group(p, i - 1, 1.7 + 0.49 * (i % 2), 0);
      parts.push(a);
      for (let j = 0; j < 38; j++) {
        const h = group(a);
        h.rotation.set(j * 0.34, j * 0.944, j * 2.4);
        ball(h, light(j % 4 ? c : cream), 0, 0.734, 0, 0.016, 0.176, 0.016);
      }
    }
    return (t, u) =>
      parts.forEach((a, i) => {
        const f = (u ? u * 2 : t * 0.39) + i * 0.33;
        a.scale.setScalar(Math.max(0.01, sin(pi * (f % 1))));
        a.rotation.y = t * 0.35;
      });
  }
  return everyday(p, o, c);
}
function everyday(p: Node, o: Parcel, c: string): Motion {
  const id = o.kind;
  if (id === "garri") {
    const bowl = group(p);
    const points = [
      [0, 0.06],
      [0.41, 0.06],
      [0.747, 0.282],
      [0.982, 0.772],
      [0.926, 0.788],
      [0.86, 0.703],
      [0.01, 0.36],
    ];
    mesh(
      bowl,
      new T.LatheGeometry(
        points.map(([r, y]) => new T.Vector2(r, y)),
        52,
      ),
      mat("#fff5d1", 0.1, 0.19),
    );
    ring(bowl, gold, 0, 0.78, 0, 0.96, 0.028, true);
    ball(bowl, "#efc978", 0, 0.654, 0, 0.9, 0.26, 0.9);
    for (let i = 0; i < 310; i++) {
      const r = 0.88 * Math.sqrt(i / 310),
        x = r * cos(i * 2.4),
        z = r * sin(i * 2.4);
      ball(
        bowl,
        i % 3 ? cream : "#deb364",
        x,
        0.657 + 0.26 * Math.sqrt(1 - (r * r) / 0.81),
        z,
        0.032,
        0.025,
        0.032,
      );
    }
    if (o.finish !== "Cold water")
      for (let i = 0; i < 17; i++)
        ball(
          bowl,
          "#a94b25",
          sin(i * 8) * 0.55,
          0.935 - (0.097 * (i % 3)) / 3,
          cos(i * 2) * 0.456,
          0.057,
          0.05,
          0.097,
        ).rotation.y = i;
    if (o.finish !== "Groundnuts") {
      cyl(
        p,
        new T.MeshPhysicalMaterial({
          color: "#9cd2ec",
          transparent: true,
          opacity: 0.47,
        }),
        1,
        0.727,
        -0.689,
        0.323,
        1.42,
        0.277,
      );
      ring(p, cream, 1, 1.43, -0.689, 0.32, 0.012, true);
      for (let i = 0; i < 3; i++)
        box(
          p,
          "#dcf8ff",
          1 + 0.118 * sin(4 * i),
          1.129,
          -0.68 + 0.117 * cos(4 * i),
          0.178,
          0.193,
          0.189,
          0.044,
        ).rotation.y = i;
    }
    return (t, u) => {
      bowl.position.y = 0.56 * sin(u * pi);
      bowl.rotation.y = tau * u;
    };
  }
  if (id === "broom") {
    for (let i = 0; i < 79; i++) {
      const a = i * 2.4,
        r = 0.49 * Math.sqrt(i / 79);
      line(
        p,
        i % 2 ? "#d5a359" : "#906229",
        0.014,
        [r * sin(a), 0.037, r * cos(a)],
        [0.173 * sin(a), 1.345, 0.173 * cos(a)],
        [0.075 * sin(a), 2.418, 0.075 * cos(a)],
      );
    }
    cyl(p, c, 0, 1.947, 0, 0.115, 0.401, 0.158);
    return (t, u) => {
      p.rotation.z = -0.194 + sin(20 * u) * 0.296;
      p.position.x = 0.781 * sin(20 * u);
    };
  }
  if (id === "drum") {
    for (const s of [-1, 1]) {
      cyl(
        p,
        "#77321c",
        0,
        1 + s * 0.476,
        0,
        s > 0 ? 0.686 : 0.29,
        0.918,
        s > 0 ? 0.29 : 0.686,
      );
      cyl(p, cream, 0, 1 + s * 0.935, 0, 0.715, 0.1);
      ring(p, c, 0, 1 + s * 0.865, 0, 0.686, 0.059, true);
    }
    for (let i = 0; i < 37; i++) {
      const a = (i * tau) / 36;
      line(
        p,
        c,
        0.019,
        [0.68 * sin(a), 0.14, 0.68 * cos(a)],
        [0.456 * sin(a + 0.083), 1, 0.456 * cos(a + 0.083)],
        [0.68 * sin(a), 1.86, 0.68 * cos(a)],
      );
    }
    const stick = group(p, 0.94, 2.26, 0.18);
    line(
      stick,
      root,
      0.05,
      [0.41, 0, 0],
      [-0.56, 0.03, 0.05],
      [-0.8, -0.204, 0.07],
    );
    return (t, u) => {
      p.rotation.x = 0.213;
      stick.rotation.z = -Math.abs(sin(31 * u)) * 0.69;
    };
  }
  if (id === "bag") {
    const map = tex(256, 256, (a) => {
      a.fillStyle = cream;
      a.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2; i++) {
        a.globalAlpha = 0.64;
        for (const x of [8, 64, 128, 192]) {
          a.fillStyle = c;
          a.fillRect(x, 0, 32, 256);
          a.fillStyle = ink;
          a.fillRect(x + 37, 0, 4, 256);
        }
        a.translate(256, 0);
        a.rotate(pi / 2);
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(3, 2);
    const cloth = new T.MeshStandardMaterial({ map });
    box(p, cloth, 0, 0.741, 0, 2.29, 1.47, 1.04, 0.14);
    box(p, ink, 0, 1.478, 0, 2.112, 0.037, 0.94);
    for (const s of [-1, 1]) {
      line(
        p,
        c,
        0.061,
        [-0.496, 0.102, s * 0.54],
        [-0.494, 1.49, s * 0.533],
        [0, 2.022, s * 0.432],
        [0.496, 1.49, s * 0.533],
        [0.496, 0.102, s * 0.54],
      );
    }
    const flap = group(p, 0, 1.49, -0.5);
    box(flap, cloth, 0, 0, 0.49, 2.182, 0.064, 0.984, 0.03);
    const surprise = group(p, 0, 1.503);
    for (let i = -2; i <= 2; i++) bloom(surprise, i * 0.295, 0, 0, coral, 0.36);
    return (t, u) => {
      flap.rotation.x = -1.32 * sin(pi * u);
      surprise.position.y = 1.03 + sin(pi * u) * 0.891;
    };
  }
  if (id === "can") {
    box(p, c, 0, 1, 0, 1.544, 1.9, 0.686, 0.147);
    for (const s of [-1, 1])
      for (const j of [-1, 1])
        box(p, c, 0, 0.962, j * 0.326, 0.108, 1.429, 0.095, 0.044).rotation.z =
          s * 0.789;
    line(
      p,
      c,
      0.104,
      [-0.324, 1.867, 0],
      [-0.217, 2.194, 0],
      [0.525, 2.194, 0],
      [0.553, 1.876, 0],
    );
    cyl(p, black, -0.597, 1.976, 0, 0.157, 0.213);
    label(p, "AMG", 0, 1.04, 0.401, 0.564, 0.127);
    return (t, u) => {
      p.rotation.y = tau * u;
      p.position.y = 0.228 * sin(pi * u);
    };
  }
  if (id === "slippers") {
    const shoes = [-1, 1].map((s) => {
      const a = group(p, s * 0.489, 0.287);
      a.rotation.y = -s * 0.208;
      box(a, ink, 0, 0, 0, 0.823, 0.203, 1.971, 0.1);
      box(a, c, 0, 0.106, 0, 0.812, 0.082, 1.94, 0.039);
      for (let i = 0; i < 12; i++) {
        const z = i * 0.05 - 0.578;
        line(
          a,
          c,
          0.038,
          [-0.386, 0.1, z],
          [-0.32, 0.397, z],
          [0, 0.466, z],
          [0.32, 0.397, z],
          [0.386, 0.1, z],
        );
      }
      label(a, "AMG", 0, 0.51, -0.311, 0.431, 0.124, ink, gold).rotation.x =
        -pi / 2;
      return a;
    });
    return (t, u) =>
      shoes.forEach((a, i) => {
        let f = sin(6 * pi * u + pi * i);
        a.rotation.x = 0.158 + f * 0.229;
        a.position.y = 0.303 + 0.29 * Math.max(0, f);
      });
  }
  if (id === "generator") {
    box(p, black, 0, 0.139, 0, 2.45, 0.171, 1.36, 0.056);
    for (const z of [-0.635, 0.635])
      line(
        p,
        ink,
        0.061,
        [-1.161, 0.08, z],
        [-1.16, 1.59, z],
        [-1.071, 1.693, z],
        [1.1, 1.69, z],
        [1.16, 1.592, z],
        [1.161, 0.08, z],
      );
    box(p, c, 0, 1.48, 0, 2.13, 0.406, 1.132, 0.113);
    cyl(p, black, 0, 1.7, 0, 0.183, 0.097);
    box(p, "#abab9d", 0, 0.76, 0, 1.826, 0.921, 0.86, 0.1);
    for (const i of Array.from({ length: 13 }, (_, i) => i))
      box(p, ink, 0.488, 0.35 + i * 0.063, 0.438, 0.69, 0.035, 0.08);
    cyl(p, black, -0.39, 0.772, 0.456, 0.459, 0.21).rotation.x = pi / 2;
    for (let i = 0; i < 16; i++) {
      const g = group(p, -0.39, 0.772, 0.576);
      g.rotation.z = (i * pi) / 8;
      box(g, "#555867", 0, 0.281, 0, 0.045, 0.256, 0.038);
    }
    label(p, "MOYIN", -0.39, 0.76, 0.61, 0.329, 0.083);
    const led = light(teal);
    ball(p, led, 0.834, 1.47, 0.587, 0.066);
    return (t, u) => {
      p.position.y = u > 0.39 && u < 1 ? 0.019 * sin(89 * u) : 0;
      led.color.set(u > 0.08 && u < 0.4 ? ink : teal);
    };
  }
  // Keke
  const taxi = group(p);
  box(taxi, c, 0, 0.702, -0.329, 1.454, 0.815, 1.943, 0.099);
  box(taxi, c, 0, 0.883, 0.74, 1.182, 0.682, 0.438, 0.123);
  box(taxi, black, 0, 1.987, -0.181, 1.484, 0.172, 2.195, 0.084);
  box(taxi, ink, 0, 1.479, -1.15, 1.39, 0.96, 0.231, 0.059);
  box(
    taxi,
    mat("#406681", 0.49, 0.11),
    0,
    1.539,
    0.916,
    1.146,
    0.81,
    0.035,
  ).rotation.x = -0.184;
  for (const i of [-1, 1]) {
    cyl(taxi, black, i * 0.612, 1.493, 0.931, 0.037, 0.975).rotation.x = -0.184;
    cyl(taxi, black, i * 0.687, 1.468, -0.811, 0.042, 0.997);
    ball(taxi, cream, i * 0.429, 0.964, 0.97, 0.084);
  }
  box(taxi, black, 0, 1.146, -0.633, 1.383, 0.176, 0.692, 0.068);
  for (const [x, z] of [
    [-0.677, -0.807],
    [0.677, -0.807],
    [0, 0.96],
  ]) {
    ring(taxi, black, x, 0.29, z, 0.202, 0.092).rotation.y = pi / 2;
    cyl(taxi, gold, x, 0.29, z, 0.138, 0.174).rotation.z = pi / 2;
  }
  label(taxi, "LAGOS", 0, 0.779, 0.976, 0.44, 0.112);
  return (t, u) => {
    taxi.position.x = u ? -2 * (1 - u) ** 4 : 0;
    taxi.rotation.y = -0.55 + 0.609 * sin(pi * u);
    taxi.position.y = 0.022 * sin(32 * u);
  };
}
