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
      color: colors[o.finish],
      metalness: 0.68,
      roughness: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.09,
    });
  const chrome = mat(colors[o.rims], 0.85, 0.21),
    base = mat("#11131a", 0.55, 0.23),
    rubber = mat("#111118", 0.1, 0.72),
    seat = colors[o.interior];
  const glass = new T.MeshPhysicalMaterial({
    color: "#6d9eaa",
    metalness: 0.34,
    transparent: true,
    opacity: 0.45,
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
    rows.forEach(([z, w, h], i) => {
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
  ball(car, paint, 0, 1.35, -0.42, 0.72, 0.068, 0.69);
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
  label(car, o.plate, 0, 0.325, 2.466, 0.542, 0.111);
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
    const door = group(car, s * 0.946, 0.737, 0.68);
    doors.push(door);
    box(door, paint, 0, -0.145, -0.724, 0.055, 0.62, 1.44, 0.026);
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
      [s * 0.55, 0.746, 2.343],
      [s * 0.76, 0.792, 2.322],
      [s * 0.89, 0.822, 2.16],
    );
    for (let i = 0; i < 3; i++)
      box(car, led, s * (0.62 + i * 0.063), 0.74, 2.35, 0.033, 0.045, 0.018);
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
    const chair = group(car, s * 0.385, 0.98, -0.4);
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
  label(key, o.plate, 0, -0.224, 0.107, 0.405, 0.095);
  for (let i = 0; i < 3; i++)
    box(key, chrome, 0, 0.26 - 0.126 * i, 0.107, 0.235, 0.055, 0.018, 0.008);
  const shine = new T.PointLight("#d2faff", 0, 4);
  car.add(shine);
  shine.position.set(0, 0.74, 2.72);
  return (t: number, u: number, open: boolean) => {
    led.color.setScalar(u > 0.14 && u < 1 ? 3 : 0.84);
    shine.intensity = u > 0.14 && u < 0.83 ? 3 : 0;
    const drive = Math.sin(pi * Math.min(1, Math.max(0, (u - 0.36) / 0.5)));
    car.position.z = drive * 0.56;
    car.rotation.y = -0.64 + drive * -0.51;
    wheels.forEach((w) => (w.rotation.x = -drive * 12));
    doors.forEach(
      (d, i) =>
        (d.rotation.y =
          (i ? -1 : 1) *
          (open ? 1.04 : Math.max(0, 1 - Math.abs(u - 0.25) * 9) * 0.86)),
    );
    key.visible = u > 0.68 && u < 1;
    key.position.set(1.48, 1.26 + 0.19 * Math.sin(u * 18), 0.9);
    key.rotation.y = t * 0.45;
  };
}
