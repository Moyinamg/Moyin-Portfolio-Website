import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  box,
  label,
  cyl,
  free,
  group,
  light,
  mesh,
  pi,
  tau,
  type Node,
} from "./shapes";
import { surface } from "./materials";

// Coordinates are shared by the terrain, furnishings and camera path.
export function destination(
  p: Node,
  island: boolean,
  finish: string,
  detail: boolean,
  dedication: string,
) {
  const stone = surface("stucco", island ? "#fffdf5" : finish, 1.8),
    wood = surface("wood", "#b78159", 1.6, 0.48);
  const trim = "#202d31",
    slab = "#faf6ed";
  const glass = new T.MeshPhysicalMaterial({
    color: "#95c9ce",
    roughness: 0.08,
    metalness: 0.23,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const villa = group(
    p,
    island ? 0.23 : 0,
    island ? 0.215 : 0,
    island ? -0.46 : -0.23,
  );
  villa.scale.setScalar(island ? 0.42 : 1);
  label(
    villa,
    dedication.trim() || (island ? "Moyin Island" : "Moyin Estate"),
    0,
    1.226,
    0.521,
    0.37,
    0.082,
  );
  const hinge = group(villa, -0.182, 0.065, 0.469);
  hinge.name = "frontDoor";
  p.userData.finish = finish;
  box(hinge, wood, 0.18, 0.35, 0, 0.36, 0.7, 0.038);
  box(hinge, trim, 0.316, 0.35, 0.035, 0.014, 0.2, 0.02);
  for (let i = 0; i < 2; i++) {
    const level = group(villa, i ? 0.18 : 0, i * 0.82, 0);
    box(level, slab, 0, 0.032, 0, 2.68, 0.065, 1.43);
    box(level, stone, 0, 0.41, -0.52, 2.48, 0.79, 0.095);
    for (const side of [-1, 1]) {
      box(level, stone, side * 1.204, 0.41, 0, 0.086, 0.79, 1.06);
      box(level, glass, side * 0.677, 0.417, 0.477, 0.952, 0.705, 0.018);
      for (let n = 0; n < 4; n++)
        box(
          level,
          trim,
          side * (0.194 + n * 0.323),
          0.42,
          0.491,
          0.014,
          0.71,
          0.02,
        );
    }
    if (i) box(level, wood, 0, 0.41, 0.477, 0.38, 0.78, 0.077);
    for (let n = 0; n < 10; n++)
      box(
        level,
        wood,
        (i ? -1 : 1) * (0.863 + n * 0.043),
        0.416,
        0.548,
        0.019,
        0.72,
        0.09,
      );
    box(level, wood, 0, 0.787, 0, 2.68, 0.058, 1.43);
    box(level, light("#ffe4ae"), 0, 0.753, 0.566, 2.54, 0.009, 0.01);
    if (i) {
      box(level, slab, 0, 0.863, 0, 2.87, 0.1, 1.57);
      box(level, glass, 0, 0.185, 0.69, 2.62, 0.25, 0.018);
      box(level, trim, 0, 0.31, 0.69, 2.62, 0.013, 0.015);
    }
  }
  box(villa, wood, 0, 0.009, 0.901, 2.68, 0.06, 0.52);
  for (let i = 0; i < 3; i++)
    box(
      villa,
      slab,
      0,
      -0.006 - i * 0.024,
      1.19 + i * 0.075,
      0.61,
      0.036,
      0.091,
    );
  if (!island) {
    if (detail) {
      const ground = new T.PlaneGeometry(24, 18);
      ground.rotateX(-pi / 2);
      mesh(p, ground, surface("sand", "#e6d7b7", 14), 0, -0.093, 4);
    }
    box(p, stone, 0, -0.132, 0.17, 3.72, 0.14, 2.86);
    box(p, trim, -0.87, -0.053, 1.13, 1.53, 0.024, 0.716);
    box(
      p,
      new T.MeshPhysicalMaterial({
        color: "#248b99",
        roughness: 0.12,
        metalness: 0.27,
      }),
      -0.87,
      -0.031,
      1.13,
      1.49,
      0.024,
      0.68,
    );
    for (let i = 0; i < 6; i++)
      box(p, wood, 0.49 + i * 0.175, -0.041, 1.22, 0.16, 0.04, 0.644);
  } else {
    const beach = new T.RingGeometry(0.0001, 1.97, 96, 29);
    beach.rotateX(-pi / 2);
    const pos = beach.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      const r =
        Math.hypot(x * 0.87, z) +
        0.084 * Math.sin(x * 4 + z * 3) +
        0.07 * Math.sin(5 * z);
      pos.setY(
        i,
        0.193 +
          0.012 * Math.sin(x * 13) * Math.cos(z * 11) -
          0.53 * Math.max(r - 1, 0),
      );
    }
    // Keep the submerged skirt inside the water disc in collection view.
    if (!detail)
      for (let i = 0; i < pos.count; i++)
        pos.setY(i, Math.max(-0.008, pos.getY(i)));
    beach.computeVertexNormals();
    mesh(p, beach, surface("sand", "#ffefd1", 5), 0, 0, 0);
    const sea = new T.CircleGeometry(detail ? 13 : 2.04, 128);
    sea.rotateX(-pi / 2);
    const water = new T.ShaderMaterial({
      uniforms: { clock: { value: 0 } },
      vertexShader: `
 varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
      fragmentShader: `
 varying vec3 v;uniform float clock;
 void main(){
 vec2 p=v.xz; float r=length(p*vec2(.87,1.))+.084*sin(4.*p.x+3.*p.y)+.07*sin(5.*p.y);
 float wave=sin(p.y*32.+clock+sin(p.x*16.+clock)+sin(p.y*12.))*.5+sin(p.y*43.+sin(p.x*26.)-clock)*.25;
 wave*=1.-smoothstep(1.8,4.2,r);
 vec3 color=mix(vec3(.09,.69,.64),vec3(.006,.094,.18),smoothstep(1.25,3.7,r+.07*wave));
 color+=.045*wave+.33*pow(max(.0,wave),5.)+.33*(1.-smoothstep(.0,.087,abs(r-1.38+wave*.05)));
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`,
    });
    mesh(p, sea, water, 0, 0, 0);
    p.userData.water = water;
    for (const x of [-0.62, 0.32]) {
      const parasol = group(p, x, 0.198, 0.648);
      cyl(parasol, wood, 0, 0.29, 0, 0.012, 0.58);
      cyl(parasol, finish, 0, 0.584, 0, 0.011, 0.137, 0.286, 18);
      for (const offset of [-0.135, 0.135])
        box(parasol, slab, offset, 0.05, 0.125, 0.174, 0.065, 0.421, 0.025);
    }
  }
  const crowns: Node[] = [];
  function palm(x: number, z: number, h: number) {
    const stem = group(p, x, island ? 0.17 : -0.068, z);
    stem.scale.setScalar(h);
    const bend = x > 0 ? 0.15 : -0.17;
    const tube = new T.TubeGeometry(
      new T.QuadraticBezierCurve3(
        new T.Vector3(),
        new T.Vector3(bend, 0.51, 0),
        new T.Vector3(bend, 1, 0.06),
      ),
      14,
      0.026,
      9,
      false,
    );
    mesh(stem, tube, wood, 0, 0, 0);
    const crown = group(stem, bend, 1, 0.06);
    crowns.push(crown);
    const vertices: number[] = [],
      colors: number[] = [];
    for (let j = 0; j < 18; j++) {
      const az = j * 2.4,
        rise = 0.32 - 0.026 * j;
      const point = (u: number, side: number) => {
        const r = 0.53 * u,
          spread = side * 0.083 * Math.sin(pi * u);
        return [
          r * Math.sin(az) + spread * Math.cos(az),
          rise * u + 0.143 * Math.sin(pi * u) - Math.abs(spread) * 0.77,
          r * Math.cos(az) - spread * Math.sin(az),
        ];
      };
      for (let n = 0; n < 26; n++)
        for (const side of [-1, 1]) {
          const u = n / 26;
          vertices.push(
            ...point(u, 0),
            ...point(u + 0.095, side),
            ...point(u + 0.045, 0),
          );
          const tone = new T.Color(
            j % 3 === 0 ? "#63802c" : j % 2 ? "#355923" : "#4c7025",
          );
          for (let m = 0; m < 3; m++) colors.push(...tone.toArray());
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    mesh(
      crown,
      g,
      new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }),
      0,
      0,
      0,
    );
  }
  if (island) {
    palm(-0.94, -0.35, 1.41);
    palm(-1.02, 0.24, 0.93);
    palm(1.04, -0.27, 1.2);
    palm(0.74, -0.94, 1.39);
  } else {
    palm(-1.59, -0.42, 1.78);
    palm(1.51, 0.14, 1.48);
  }
  return (t: number, u: number) => {
    const arc = Math.sin(u * pi);
    crowns.forEach((c, i) => (c.rotation.x = 0.036 * Math.sin(t * 1.3 + i)));
    if (island) p.userData.water.uniforms.clock.value = t;
    hinge.rotation.y = 1.44 * T.MathUtils.smoothstep(arc, 0.34, 0.85);
    p.rotation.y =
      (island ? -0.32 : -0.36) * (1 - arc) +
      (island ? tau * u : 0.35 * Math.sin(u * tau));
  };
}

export function furnish(
  root: Node,
  kind: string,
  valid: () => boolean,
  draw: () => void,
) {
  const loader = new GLTFLoader();
  function place(name: string, spots: number[][]) {
    loader.load(
      "/gift-assets/" + name + ".gltf",
      ({ scene }) => {
        if (!valid()) {
          free(scene);
          return;
        }
        // Poly Haven supplies four plant variants in a line. Cluster them around the root.
        if (name === "fern" || name === "shrub")
          scene.children.forEach((plant, i) => {
            plant.position.set(
              0.18 * Math.sin(i * 2.4),
              0,
              0.18 * Math.cos(i * 2.4),
            );
            plant.rotation.y = i * 2.4;
          });
        scene.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.castShadow = o.receiveShadow = true;
          }
        });
        spots.forEach(([x, y, z, size, angle], i) => {
          const item = i ? scene.clone() : scene;
          item.position.set(x, y, z);
          item.rotation.y = angle;
          item.scale.setScalar(size);
          root.add(item);
        });
        draw();
      },
      undefined,
      () => {
        /* The main scene remains interactive offline. */
      },
    );
  }
  if (kind === "house") {
    place("sofa", [
      [-0.66, 0.068, -0.416, 0.45, 0],
      [0.77, 0.89, -0.39, 0.44, 0],
    ]);
    place("chair", [
      [0.76, 0.068, -0.24, 0.41, -0.6],
      [-0.48, 0.89, -0.24, 0.4, 0.75],
    ]);
    place("fern", [
      [-1.45, -0.05, 0.27, 0.73, 0],
      [1.39, -0.05, 0.46, 0.61, 1],
    ]);
  } else if (kind === "island") {
    place("fern", [
      [-0.87, 0.17, -0.23, 0.6, 0],
      [0.96, 0.18, -0.28, 0.56, 2],
      [-0.48, 0.17, -0.94, 0.77, 1],
    ]);
    place("shrub", [
      [-1.02, 0.17, 0.04, 0.68, 1.52],
      [0.65, 0.17, -0.71, 0.52, -1],
    ]);
  } else if (kind === "goat")
    place("fern", [
      [-1.28, 0, -0.86, 0.82, 1],
      [1.33, 0, -0.74, 0.64, 2],
    ]);
}
