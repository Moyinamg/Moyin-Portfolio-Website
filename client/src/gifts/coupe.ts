import { surface } from "./materials";
import * as T from "three";
import {
  group,
  mesh,
  box,
  line,
  ring,
  cyl,
  ball,
  mat,
  light,
  label,
  colors,
  gold,
  ink,
  pi,
  tau,
  type Node,
  type XYZ,
} from "./shapes";
import type { Parcel } from "@shared/gifts";
export function coupe(p: Node, o: Parcel) {
  const car = group(p),
    paint = new T.MeshPhysicalMaterial({
      color: o.finish === "Obsidian" ? "#090e14" : colors[o.finish],
      metalness: 0.44,
      roughness: 0.19,
      clearcoat: 1,
      clearcoatRoughness: 0.09,
    });
  const chrome = mat(colors[o.rims], 0.85, 0.21),
    base = mat("#11131a", 0.55, 0.23),
    rubber = mat("#111118", 0.1, 0.72),
    seat = surface("hide", colors[o.interior], 1.25, 0.54);
  const glass = new T.MeshPhysicalMaterial({
    color: "#182630",
    metalness: 0.34,
    transparent: true,
    opacity: 0.61,
    roughness: 0.09,
    side: T.DoubleSide,
    depthWrite: false,
  });
  // Stations along the nose, shoulders and fastback. Each row spans a half cross-section.
  function shell(
    rows: number[][],
    material: T.Material,
    low: number,
    roof = false,
  ) {
    const shape = new T.BufferGeometry(),
      pos: number[] = [],
      ix: number[] = [];
    const path = new T.CatmullRomCurve3(
      rows.map(([z, w, h]) => new T.Vector3(z, w, h)),
    );
    const stations = path.getPoints(rows.length * 6);
    stations.forEach(({ x: z, y: w, z: h }, i) => {
      const section = roof
        ? [
            [1, low],
            [0.92, h - 0.04],
            [0.72, h],
            [0, h + 0.045],
          ]
        : [
            [0.93, low],
            [1, 0.5],
            [1, h - 0.09],
            [0.84, h],
            [0.56, h + 0.01],
            [0, h - 0.03],
          ];
      const pts = [
        ...section.slice(0, -1).map(([u, v]) => [-u, v]),
        ...section.reverse(),
      ];
      const l = pts.length;
      pts.forEach(([u, v], j) => {
        const k = i * l + j;
        pos.push(w * u, v, z);
        const cut = roof ? 1 : 4;
        const inDoor = z > -0.757 && z <= 0.67;
        if (inDoor && (j <= cut || j >= l - cut)) return;
        if (i && j) ix.push(k - l - 1, k - 1, k, k, k - l, k - l - 1);
      });
    });
    shape.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    shape.setIndex(ix);
    shape.computeVertexNormals();
    material.side = T.DoubleSide;
    mesh(car, shape, material);
  }
  shell(
    [
      [-2.33, 0.79, 0.84],
      [-2.19, 0.94, 0.94],
      [-1.86, 1, 1],
      [-1.38, 1.02, 1.04],
      [-1, 0.975, 0.95],
      [-0.35, 0.93, 0.91],
      [0.5, 0.93, 0.92],
      [1.05, 0.98, 0.94],
      [1.46, 1, 0.985],
      [1.84, 0.985, 0.9],
      [2.18, 0.94, 0.78],
      [2.36, 0.76, 0.69],
    ],
    paint,
    0.22,
  );
  shell(
    [
      [-1.81, 0.77, 0.99],
      [-1.38, 0.78, 1.15],
      [-0.92, 0.77, 1.3],
      [-0.5, 0.76, 1.35],
      [0.04, 0.77, 1.33],
      [0.84, 0.88, 0.949],
    ],
    glass,
    0.91,
    true,
  );
  shell(
    [
      [-1.23, 0.62, 1.237],
      [-0.94, 0.68, 1.318],
      [-0.54, 0.702, 1.361],
      [-0.18, 0.691, 1.36],
      [0.078, 0.668, 1.33],
    ],
    paint,
    1.236,
    true,
  );
  box(car, base, 0, 0.299, -0.07, 1.84, 0.11, 1.82, 0.045);
  box(car, base, 0, 0.645, -0.79, 1.79, 0.72, 0.18, 0.06);
  box(car, base, 0, 0.616, 0.69, 1.81, 0.647, 0.18, 0.073);
  box(car, base, 0, 0.586, -0.09, 0.256, 0.512, 1.36, 0.055);
  for (let i = -3; i <= 3; i++)
    box(car, chrome, i * 0.061, 0.84, 0.137, 0.038, 0.012, 0.121, 0.004);

  box(car, paint, 0, 0.57, -2.29, 1.64, 0.59, 0.16, 0.08);
  box(car, paint, 0, 0.447, 2.255, 1.73, 0.52, 0.19, 0.09);
  box(car, base, 0, 0.217, 2.29, 1.87, 0.07, 0.29, 0.03);
  box(car, base, 0, 0.47, 2.366, 1.16, 0.49, 0.09, 0.044);
  const led = light("#dae9ee");
  const wheels: Node[] = [],
    doors: Node[] = [];
  for (let j = -7; j <= 7; j++)
    box(
      car,
      chrome,
      j * 0.071,
      0.47,
      2.42,
      0.017,
      0.434 - 0.09 * (j / 7) ** 4,
      0.023,
      0.006,
    );
  label(car, "MOYIN AMG", 0, 0.325, 2.466, 0.542, 0.111);
  ring(car, chrome, 0, 0.54, 2.45, 0.118, 0.013);
  for (let i = 0; i < 3; i++) {
    let a = (i * tau) / 3;
    line(
      car,
      chrome,
      0.009,
      [0, 0.54, 2.46],
      [0.112 * Math.sin(a), 0.54 + 0.112 * Math.cos(a), 2.46],
    );
  }
  for (const s of [-1, 1]) {
    box(car, base, s * 0.865, 0.24, 0, 0.21, 0.155, 2.21, 0.053);
    const door = group(car, s * 0.93, 0.737, 0.69);
    doors.push(door);
    box(door, paint, 0, -0.139, -0.736, 0.096, 0.633, 1.475, 0.047);
    box(door, base, -s * 0.06, -0.125, -0.729, 0.068, 0.559, 1.399, 0.03);
    box(door, seat, -s * 0.1, -0.087, -0.731, 0.048, 0.206, 1.204, 0.022);
    box(door, chrome, -s * 0.132, -0.058, -0.55, 0.023, 0.032, 0.386, 0.01);
    line(
      door,
      paint,
      0.034,
      [0, 0.14, 0],
      [-s * 0.048, 0.18, -0.69],
      [-s * 0.008, 0.181, -1.45],
    );
    const pane = new T.BufferGeometry();
    pane.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          [0, 0.16, 0],
          [-0.23, 0.604, -0.66],
          [-0.245, 0.598, -1.44],
          [0, 0.16, -1.44],
        ].flatMap(([x, y, z]) => [x * s, y, z]),
        3,
      ),
    );
    pane.setIndex([0, 1, 2, 0, 2, 3]);
    pane.computeVertexNormals();
    mesh(door, pane, glass, 0, 0, 0);
    line(
      door,
      base,
      0.017,
      [0, 0.187, -1.448],
      [-s * 0.113, 0.388, -1.448],
      [-s * 0.235, 0.588, -1.448],
    );
    line(
      door,
      base,
      0.025,
      [0, 0.157, -0.192],
      [s * 0.068, 0.19, -0.152],
      [s * 0.117, 0.25, -0.125],
    );

    box(door, chrome, s * 0.037, 0.06, -1.23, 0.016, 0.034, 0.22, 0.01);
    ball(door, paint, s * 0.098, 0.255, -0.125, 0.16, 0.06, 0.092);
    line(
      car,
      paint,
      0.032,
      [s * 0.87, 0.93, 0.84],
      [s * 0.7, 1.31, 0.05],
      [s * 0.658, 1.34, -0.59],
      [s * 0.79, 1.03, -1.6],
    );
    line(
      car,
      chrome,
      0.011,
      [s * 0.93, 0.9, 0.76],
      [s * 0.93, 0.9, -0.68],
      [s * 0.84, 0.978, -1.34],
    );
    line(
      car,
      paint,
      0.034,
      [s * 0.345, 0.743, 2.21],
      [s * 0.43, 0.929, 1.43],
      [s * 0.55, 0.95, 0.84],
    );
    box(car, base, s * 0.724, 0.454, 2.357, 0.25, 0.245, 0.06, 0.025);
    ball(car, base, s * 0.724, 0.753, 2.214, 0.217, 0.069, 0.183).rotation.y =
      -s * 0.49;
    line(
      car,
      led,
      0.019,
      [s * 0.55, 0.78, 2.354],
      [s * 0.76, 0.809, 2.37],
      [s * 0.89, 0.822, 2.16],
    );
    for (let i = 0; i < 3; i++)
      box(car, led, s * (0.62 + i * 0.063), 0.757, 2.383, 0.033, 0.045, 0.022);
    box(
      car,
      light("#ff2730"),
      s * 0.492,
      0.754,
      -2.384,
      0.567,
      0.056,
      0.032,
      0.016,
    );
    box(car, base, s * 0.57, 0.33, -2.4, 0.362, 0.14, 0.091, 0.043);
    for (const x of [0.49, 0.65])
      ring(car, chrome, s * x, 0.32, -2.451, 0.066, 0.012);
    cyl(car, base, s * 0.57, 1.02, -2.01, 0.022, 0.2);
    const chair = group(car, s * 0.418, 0.931, -0.423);
    box(chair, seat, 0, -0.36, 0.194, 0.53, 0.185, 0.56, 0.076);
    box(chair, seat, 0, -0.158, 0, 0.51, 0.536, 0.182, 0.067).rotation.x = -0.1;
    for (const side of [-1, 1])
      box(
        chair,
        seat,
        0.22 * side,
        -0.093,
        0.063,
        0.097,
        0.54,
        0.15,
        0.046,
      ).rotation.x = -0.13;
    for (let j = 0; j < 5; j++)
      box(chair, base, 0, -0.24 + j * 0.073, 0.108, 0.31, 0.007, 0.014);
    for (let j = 0; j < 3; j++)
      box(
        car,
        base,
        s * 0.942,
        0.705,
        0.818 + j * 0.049,
        0.028,
        0.18,
        0.026,
        0.01,
      ).rotation.x = -0.34;

    box(chair, seat, 0, 0.07, 0, 0.44, 0.43, 0.15, 0.063).rotation.x = -0.12;
    box(chair, seat, 0, 0.279, -0.066, 0.253, 0.16, 0.15, 0.057);
    for (const z of [-1.44, 1.44]) {
      const wheel = group(car, s * 0.931, 0.395, z);
      wheels.push(wheel);
      wheel.rotation.y = (s * pi) / 2;
      const rotate = (m: Node) => {
        m.rotation.x = pi / 2;
      };
      rotate(cyl(wheel, rubber, 0, 0, 0, 0.393, 0.281));
      ring(wheel, rubber, 0, 0, 0.119, 0.34, 0.054);
      rotate(cyl(wheel, base, 0, 0, 0.142, 0.302, 0.035));
      ring(wheel, chrome, 0, 0, 0.17, 0.299, 0.019);
      rotate(cyl(wheel, mat("#767674", 0.5), 0, 0, 0.163, 0.232, 0.012));
      for (let j = 0; j < 22; j++) {
        const a = (j * tau) / 22;
        ball(
          wheel,
          base,
          0.201 * Math.sin(a),
          0.201 * Math.cos(a),
          0.183,
          0.011,
        );
      }
      box(wheel, "#ac3a1a", 0.157, 0, 0.179, 0.088, 0.252, 0.039, 0.018);
      for (let j = 0; j < 10; j++) {
        const arm = group(wheel);
        arm.rotation.z = (j * tau) / 10;
        box(
          arm,
          chrome,
          0,
          0.157,
          0.186,
          0.027,
          0.268,
          0.025,
          0.008,
        ).rotation.z = 0.13;
      }
      rotate(cyl(wheel, chrome, 0, 0, 0.195, 0.068, 0.035));
      const arc: XYZ[] = Array.from({ length: 13 }, (_, i) => [
        s * 1.004,
        0.395 + 0.433 * Math.sin((pi * i) / 12),
        z + 0.433 * Math.cos((pi * i) / 12),
      ]);
      line(car, paint, 0.038, ...arc);
    }
  }
  box(car, base, 0, 1.12, -2, 1.83, 0.052, 0.235, 0.02);
  box(car, base, 0, 0.964, 0.424, 1.56, 0.096, 0.3, 0.04);
  ring(car, base, -0.38, 1.08, 0.18, 0.134, 0.019);
  box(car, light("#80ddff"), 0, 1.054, 0.324, 0.286, 0.155, 0.015);
  const key = group(p);
  box(key, chrome, 0, 0, 0, 0.52, 0.89, 0.14, 0.066);
  box(key, base, 0, 0, 0.057, 0.464, 0.825, 0.089, 0.04);
  ring(key, chrome, 0, 0.491, 0, 0.133, 0.026);
  label(key, "MOYIN AMG", 0, -0.224, 0.107, 0.405, 0.095);
  for (let i = 0; i < 3; i++)
    box(key, chrome, 0, 0.26 - 0.126 * i, 0.107, 0.235, 0.055, 0.018, 0.008);
  const shine = new T.PointLight("#d2faff", 0, 4);
  car.add(shine);
  shine.position.set(0, 0.74, 2.72);
  // Tracking shot through an open-sided motor gallery. Travel in the
  // vehicle frame so tyre rotation follows road distance, even during orbit.
  const road = group(p),
    asphalt = mat("#302f2f", 0.19, 0.66),
    limestone = mat("#867d70");
  const signs: Node[] = [];
  const moving = [asphalt, limestone, light("#fff5dc")];
  moving.forEach((m) => {
    m.transparent = true;
    m.depthWrite = false;
  });
  const floor = box(road, asphalt, 0, -0.074, 0, 26, 0.115, 62);
  floor.castShadow = false;
  floor.renderOrder = -4;
  for (const side of [-1, 1]) {
    box(road, limestone, side * 4.5, 0.29, 0, 0.37, 0.64, 55).renderOrder = -3;
    for (let j = 0; j < 10; j++) {
      const post = group(road, side * 4.5);
      signs.push(post);
      box(post, limestone, 0, 2.19, 0, 0.38, 4.4, 0.49).renderOrder = -2;
      box(
        post,
        moving[2],
        -side * 0.21,
        1.94,
        0.02,
        0.03,
        2.62,
        0.085,
      ).renderOrder = -1;
      box(
        post,
        moving[2],
        -side * 2.4,
        0.001,
        0,
        0.087,
        0.005,
        2.62,
      ).renderOrder = -1;
    }
  }
  let hinging = 0,
    prev = 0;
  return (t: number, u: number, open: boolean) => {
    const delta = t - prev;
    prev = t;
    const target = open
      ? 1
      : Math.sin(pi * T.MathUtils.clamp((u - 0.09) / 0.24, 0, 1)) ** 2;
    hinging += (target - hinging) * (t ? 1 - Math.exp(-delta * 8) : 1);

    led.color.setScalar(u > 0.14 && u < 1 ? 3 : 0.84);
    shine.intensity = u > 0.14 && u < 0.83 ? 3 : 0;
    const drive = Math.sin(pi * Math.min(1, Math.max(0, (u - 0.36) / 0.5)));
    car.position.z = drive * 0.28;
    car.position.x = -drive * 0.19;
    car.rotation.y = -0.78 + drive * -0.49;
    const progress = T.MathUtils.smoothstep(u, 0.35, 0.83);
    const distance = progress * 36;
    road.visible = drive > 0.002 && t > 0;
    road.rotation.y = car.rotation.y;
    moving.forEach(
      (m) => (m.opacity = T.MathUtils.smoothstep(drive, 0.04, 0.54)),
    );
    signs.forEach((post, j) => {
      post.position.z = (j % 10) * 5 - 25 - (distance % 5);
      if (j >= 10) post.visible = false;
    });
    wheels.forEach(
      (w, i) => (w.rotation.z = ((i < 2 ? 1 : -1) * distance) / 0.395),
    );
    doors.forEach((d, i) => (d.rotation.y = (i ? -1 : 1) * hinging * 1.09));
    key.visible = u > 0.72 && u < 1;
    key.scale.setScalar(
      Math.sin(pi * T.MathUtils.clamp((u - 0.72) / 0.28, 0, 1)) * 1.55,
    );
    key.position.set(1.18, 1.04 + 0.11 * Math.sin(u * 18), 1.53);
    key.rotation.y = 0.44 * Math.sin(u * 14);
  };
}
