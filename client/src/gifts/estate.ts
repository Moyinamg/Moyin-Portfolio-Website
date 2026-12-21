import * as T from "three";
import {
  ball,
  box,
  cyl,
  ring,
  mesh,
  group,
  line,
  mat,
  tex,
  label,
  colors,
  pi,
  tau,
  type Node,
} from "./shapes";
import type { Parcel } from "@shared/gifts";
const { sin, cos } = Math;
function random() {
  let seed = 5489;
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function instances(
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
export function breakfast(p: Node, o: Parcel, small: boolean) {
  const rand = random();
  const wood = tex(1024, 512, (c) => {
    c.fillStyle = "#713916";
    c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 1700; i++) {
      const y = rand() * 512;
      c.beginPath();
      c.strokeStyle = i % 2 ? "#e9b88741" : "#260d0533";
      c.lineWidth = rand() * 2;
      for (let x = 0; x <= 1024; x += 8)
        c.lineTo(
          x,
          y +
            11 * sin(x * 0.019 + y * 0.02) +
            2 * sin(x * 0.062 + y * 0.037) +
            rand() * 1.2,
        );
      c.stroke();
    }
  });
  const walnut = new T.MeshStandardMaterial({ map: wood, roughness: 0.32 });
  function bowl(parent: Node) {
    const q = group(parent);
    q.name = "dish-shell";
    const outline = [
      [0, 0],
      [0.48, 0.012],
      [0.57, 0.044],
      [0.68, 0.13],
      [0.91, 0.395],
      [1, 0.568],
      [1.01, 0.64],
      [0.998, 0.659],
      [0.96, 0.66],
      [0.943, 0.628],
      [0.91, 0.548],
      [0.75, 0.287],
      [0.56, 0.149],
      [0, 0.147],
    ];
    mesh(
      q,
      new T.LatheGeometry(
        outline.map(([r, y]) => new T.Vector2(r, y)),
        96,
      ),
      walnut,
      0,
      0,
      0,
    );
    for (const y of [0.54, 0.566, 0.606])
      ring(q, "#c28950", 0, y, 0, 0.985 + (y - 0.54) * 0.25, 0.005, true);
  }
  const dish = group(p, -0.22);
  bowl(dish);
  const cereal = group(dish);
  const profile = Array.from({ length: 37 }, (_, i) => {
    const r = i * 0.026;
    return new T.Vector2(r, 0.994 - 0.45 * Math.pow(r, 1.25));
  });
  mesh(
    cereal,
    new T.LatheGeometry(profile.reverse(), 72),
    mat("#dec38c"),
    0,
    0,
    0,
  );
  instances(
    cereal,
    new T.IcosahedronGeometry(1, 0),
    small ? 3800 : 11500,
    (m) => {
      const a = rand() * tau,
        r = Math.sqrt(rand()) * 0.939;
      m.position.set(
        cos(a) * r,
        1 - 0.45 * Math.pow(r, 1.25) + 0.017 * rand(),
        sin(a) * r,
      );
      m.rotation.set(a, rand() * 3, rand() * 3);
      m.scale.setScalar((small ? 1.68 : 1.12) * (0.006 + rand() * 0.012));
      return ["#fff0c3", "#efce94", "#e6bc71", "#fff3d9", "#ffedb8"][
        Math.floor(rand() * 5)
      ];
    },
  );
  const nuts = group(p, 0.98, 0, 0.66);
  nuts.scale.setScalar(0.457);
  if (o.finish !== "Cold water") {
    bowl(nuts);
    for (let i = 0; i < 66; i++) {
      const a = i * 2.4,
        r = 0.78 * Math.sqrt(i / 66);
      const node = group(nuts, r * cos(a), 0.929 - 0.45 * r * r, r * sin(a));
      node.rotation.set(rand() * 0.5, rand() * pi, rand() * 0.3);
      for (const s of [-1, 1])
        ball(
          node,
          i % 3 ? "#ca7e42" : "#e7ae73",
          0,
          0,
          s * 0.063,
          0.097,
          0.102,
          0.131,
        );
      line(
        node,
        "#a76538",
        0.005,
        [0, 0.097, -0.153],
        [0, 0.093, 0],
        [0, 0.097, 0.153],
      );
    }
  }
  const cup = group(p, 0.884, 0, -0.61);
  if (o.finish !== "Groundnuts") {
    const glass = new T.MeshPhysicalMaterial({
      color: "#daf0ed",
      roughness: 0.07,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: T.DoubleSide,
    });
    cyl(cup, glass, 0, 0.704, 0, 0.356, 1.394, 0.291, 72);
    cyl(cup, glass, 0, 0.605, 0, 0.34, 1.08, 0.29);
    for (const y of [0.05, 1.13, 1.399])
      ring(cup, glass, 0, y, 0, 0.29 + y * 0.047, 0.013, true);
    for (let i = 0; i < 5; i++)
      box(
        cup,
        glass,
        0.15 * cos(2 * i),
        1.046 + i * 0.038,
        0.15 * sin(i * 2),
        0.207,
        0.2,
        0.211,
        0.035,
      ).rotation.set(i, 0.5 * i, 0.8);
    for (let i = 0; i < 96; i++) {
      const y = rand(),
        a = rand() * tau;
      ball(
        cup,
        glass,
        (0.3 + y * 0.05) * cos(a),
        y + 0.1,
        (0.3 + y * 0.05) * sin(a),
        0.009 + rand() * 0.014,
      );
    }
  }
  return (_t: number, u: number) => {
    const f = sin(pi * u) ** 2;
    dish.position.z = 0.25 * f;
    dish.rotation.y = 0.44 * f;
    nuts.position.x = 0.98 + 0.68 * Math.max(0, sin(tau * u)) ** 2;
    cup.position.y = 0.32 * f;
    cup.rotation.z = 0.22 * f;
  };
}

// Oval cross-sections follow a spine along local Z. Interpolate between
// stations so the neck, muzzle and barrel taper continuously.
function form(q: Node, material: T.Material, rows: number[][]) {
  const pts: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  const paths = [0, 1, 2, 3].map(
    (i) =>
      new T.CatmullRomCurve3(rows.map((row, j) => new T.Vector3(row[i], j, 0))),
  );
  const n = rows.length * 5;
  for (let j = 0; j <= n; j++) {
    const [z, y, w, h] = paths.map((path) => path.getPoint(j / n).x);
    for (let i = 0; i < 32; i++) {
      uv.push(i / 32, j / n);
      const a = (tau * i) / 32;
      pts.push(w * cos(a), y + h * sin(a), z);
      const k = j * 32 + i,
        b = j * 32 + ((i + 1) % 32);
      if (j) indices.push(k - 32, b - 32, k, b - 32, b, k);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(q, geo, material, 0, 0, 0);
}
export function goat(p: Node, o: Parcel) {
  const rand = random(),
    animal = group(p),
    body = group(animal, 0, 1.03);
  animal.rotation.y = -1.08;
  const fur = mat(colors[o.finish], 0, 1);
  const dark = mat("#30221c"),
    brown = mat("#946446"),
    horn = mat("#a78d66");
  const grain = tex(512, 256, (c) => {
    c.fillStyle = "#fbf8ed";
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 36000; i++) {
      c.fillStyle = i % 2 ? "#44332429" : "#fff6e891";
      c.fillRect(rand() * 512, rand() * 256, 0.65, rand() * 11);
    }
  });
  fur.map = grain;
  fur.bumpMap = grain;
  fur.bumpScale = 0.022;
  form(body, fur, [
    [-0.87, 0.06, 0.001, 0.005],
    [-0.78, 0.03, 0.235, 0.274],
    [-0.58, 0, 0.334, 0.377],
    [-0.24, -0.06, 0.387, 0.421],
    [0.17, -0.058, 0.357, 0.413],
    [0.43, 0.015, 0.311, 0.387],
    [0.603, 0.04, 0.234, 0.309],
    [0.69, 0.079, 0.008, 0.019],
  ]);
  const neck = group(body, 0, 0.09, 0.414);
  neck.rotation.x = -0.92;
  form(neck, fur, [
    [-0.24, 0, 0.18, 0.23],
    [0, 0, 0.268, 0.34],
    [0.31, 0, 0.209, 0.25],
    [0.6, 0, 0.16, 0.176],
    [0.83, 0, 0.145, 0.162],
  ]);
  const head = group(body, 0, 0.686, 0.864);
  form(head, fur, [
    [-0.22, 0.019, 0.016, 0.024],
    [-0.12, 0.033, 0.177, 0.21],
    [0.03, 0.025, 0.222, 0.246],
    [0.191, -0.032, 0.186, 0.198],
    [0.371, -0.122, 0.123, 0.141],
    [0.497, -0.168, 0.103, 0.092],
    [0.53, -0.16, 0.001, 0.034],
  ]);
  const ears: Node[] = [],
    legs: Node[] = [],
    eyes: Node[] = [];
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.16, 0.11, -0.019);
    ears.push(ear);
    ball(ear, fur, 0.166 * s, 0, 0, 0.204, 0.076, 0.05);
    ball(ear, "#b37b60", s * 0.178, 0, 0.029, 0.157, 0.055, 0.026);
    const spike = group(head, s * 0.114, 0.167, -0.047);
    spike.rotation.z = -s * 0.26;
    for (let j = 0; j < 17; j++) {
      const a = j / 17;
      cyl(
        spike,
        horn,
        0,
        0.404 * a,
        -0.39 * a * a,
        0.062 * (1 - a),
        0.052,
        0.069 * (1 - a),
      ).rotation.x = -Math.atan(1.8 * a);
    }
    const eye = group(head, s * 0.18, 0.051, 0.175);
    eye.rotation.y = s * 0.99;
    eyes.push(eye);
    ball(eye, brown, 0, 0, -0.014, 0.084, 0.056, 0.023);
    ball(eye, dark, 0, 0, 0, 0.06, 0.04, 0.021);
    ball(eye, "#b88639", 0, 0, 0.011, 0.039, 0.032, 0.018);
    ball(eye, "#110e0c", 0, 0, 0.025, 0.033, 0.008, 0.007);
    ball(eye, "#fff7d6", -0.021, 0.012, 0.03, 0.006);
    ball(head, dark, s * 0.048, -0.156, 0.51, 0.032, 0.018, 0.023);
    line(
      head,
      dark,
      0.005,
      [s * 0.092, -0.216, 0.415],
      [s * 0.063, -0.229, 0.47],
      [0, -0.228, 0.498],
    );
    for (const end of [-1, 1]) {
      const leg = group(animal, s * 0.189, 0.963, end * 0.512);
      legs.push(leg);
      const bend = end === 1 ? -0.048 : -0.139;
      ball(leg, fur, 0, -0.069, 0, 0.134, 0.366, 0.162);
      cyl(leg, fur, 0, -0.261, bend / 2, 0.111, 0.411, 0.061).rotation.x =
        -bend * 2.5;
      ball(leg, fur, 0, -0.475, bend, 0.065, 0.091, 0.073);
      cyl(leg, fur, 0, -0.652, bend / 2, 0.054, 0.409, 0.042).rotation.x =
        bend * 2.42;
      ball(leg, fur, 0, -0.842, 0, 0.051, 0.069, 0.048);
      for (const k of [-1, 1])
        cyl(
          leg,
          dark,
          0.031 * k,
          -0.91,
          0.035,
          0.039,
          0.096,
          0.048,
          10,
        ).rotation.x = -0.26;
    }
  }
  const tail = group(body, 0, 0.136, -0.728);
  ball(tail, fur, 0, 0.112, -0.093, 0.071, 0.19, 0.093).rotation.x = -0.68;
  for (let i = 0; i < 34; i++)
    cyl(
      head,
      i % 5 ? fur : brown,
      0.106 * (rand() - 0.5),
      -0.329,
      0.303 + rand() * 0.073,
      0.012,
      0.194 + rand() * 0.158,
      0.002,
    ).rotation.x = 0.21 + rand() * 0.29;
  for (let j = 0; j < 3; j++)
    line(
      head,
      brown,
      0.006,
      [-0.095, -0.096 + j * 0.012, 0.276],
      [0, -0.085 + j * 0.012, 0.306],
      [0.09, -0.088 + j * 0.012, 0.29],
    );
  cyl(neck, brown, 0, 0, 0.524, 0.207, 0.062, 0.209).rotation.x = pi / 2;
  if (o.name) label(body, o.name, 0, 0.201, 0.774, 0.369, 0.095, "#48331c");
  return (t: number, u: number) => {
    const a = sin(pi * u) ** 2;
    head.rotation.y = 0.68 + 0.11 * sin(t * 0.91) + 0.55 * a;
    head.rotation.x = 0.073 + 0.056 * sin(t * 1.24) - 0.19 * a;
    body.scale.y = 1 + 0.009 * sin(2 * t);
    tail.rotation.z = 0.24 * sin(5 * t);
    ears.forEach(
      (e, i) =>
        (e.rotation.z =
          (i ? 1 : -1) *
          (-0.34 +
            0.36 * a +
            0.16 * Math.pow(Math.max(0, sin(t * 3.1 + i)), 10))),
    );
    eyes.forEach(
      (e) => (e.scale.y = 1 - 0.94 * Math.max(0, cos(t * 1.76 + 2)) ** 200),
    );
    legs.forEach(
      (l, i) =>
        (l.rotation.x =
          a * 0.22 * sin(8 * pi * u + (i === 1 || i === 2 ? pi : 0))),
    );
    animal.position.z = 0.29 * a;
  };
}

export function roses(p: Node, o: Parcel) {
  const rand = random(),
    groups: Node[] = [];
  const petal = new T.PlaneGeometry(1, 1, 5, 5),
    v = petal.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i) + 0.5;
    v.setXYZ(
      i,
      x * Math.sin(y * 2.43 + 0.19),
      y * 0.84 + 0.104 * cos(x * 6) + 0.018 * sin(21 * x),
      0.39 * y * y + 0.53 * x * x - 0.09 * sin(5 * y),
    );
  }
  petal.computeVertexNormals();
  const leaf = new T.PlaneGeometry(1, 1, 4, 6),
    l = leaf.attributes.position;
  for (let i = 0; i < l.count; i++) {
    const x = l.getX(i),
      y = l.getY(i);
    l.setXYZ(i, x * (0.07 + cos(pi * y)), y, 0.32 * y * y + 0.19 * Math.abs(x));
  }
  leaf.computeVertexNormals();
  for (let j = 0; j < 6; j++) {
    const bed = group(p);
    groups.push(bed);
    const stems = Array.from({ length: 22 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      return {
        x: side * (0.76 + rand() * 1.9),
        y: 0.26 + rand() * 0.59,
        z: 1.64 - j * 1.11 - rand(),
        s: 0.056 + 0.098 * rand(),
        a: rand() * pi,
      };
    });
    instances(bed, new T.CylinderGeometry(0.006, 0.012, 1, 5), 22, (m, i) => {
      const { x, y, z } = stems[i];
      m.position.set(x, y / 2, z);
      m.scale.set(1, y, 1);
      return "#45542c";
    });
    instances(bed, leaf, 22 * 13, (m, i) => {
      const { x, y, z } = stems[Math.floor(i / 13)];
      const a = i * 2.4;
      m.position.set(x + 0.123 * cos(a), rand() * y, z + 0.123 * sin(a));
      m.rotation.set(0.65 + rand() * 0.76, -a, rand() * 0.43 - 0.2, "YXZ");
      m.scale.set(0.135, 0.313, 0.095);
      return ["#213519", "#4e6023", "#1b2516"][i % 3];
    });
    instances(bed, petal, 22 * 26, (m, i) => {
      const n = Math.floor(i / 26),
        { x, y, z, s, a } = stems[n],
        k = (i % 26) / 26,
        b = i * 2.4,
        r = 0.52 * k * s;
      m.position.set(x + r * sin(b), y - 0.12 * k * s, z + r * cos(b));
      m.rotation.set(-0.66 + 0.89 * k + 0.27 * cos(a), b, 0.24 * sin(i), "YXZ");
      m.rotateOnWorldAxis(new T.Vector3(1, 0, 0), 0.67 + 0.27 * cos(a));
      m.scale.setScalar(s * (0.55 + k * 0.68));
      return n % 4
        ? o.finish === "Blush"
          ? n % 3
            ? "#e57869"
            : "#b24438"
          : colors[o.finish]
        : n % 8
          ? "#fff0db"
          : "#e99a75";
    });
  }
  return (t: number, u: number) =>
    groups.forEach((g, i) => {
      g.scale.y = u
        ? 1 -
          0.53 *
            Math.sin(pi * T.MathUtils.clamp((u - i * 0.055) * 1.56, 0, 1)) ** 2
        : 1;
      g.rotation.z = 0.008 * sin(t * 1.4 + i);
    });
}
