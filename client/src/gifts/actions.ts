import { instances } from "./shapes";
import { cues } from "./timeline";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  ball,
  box,
  cyl,
  line,
  mesh,
  mat,
  group,
  free,
  light,
  ring,
  pi,
  tau,
  type Node,
} from "./shapes";
import { surface } from "./materials";
const ease = T.MathUtils.smoothstep,
  clamp = (x: number) => T.MathUtils.clamp(x, 0, 1);

export function preparation(dish: Node, cereal: Node) {
  const water = new T.MeshPhysicalMaterial({
    color: "#c3e9f4",
    transparent: true,
    opacity: 0.63,
    roughness: 0.078,
    depthWrite: false,
  });
  const milk = mat("#fff8de", 0, 0.23);
  const mix = water.clone();
  const surface = mesh(dish, new T.CircleGeometry(0.884, 72), mix, 0, 0.61, 0);
  surface.rotation.x = -pi / 2;
  const spouts = [water, milk].map((material, i) => {
    const jug = group(dish);
    cyl(jug, i ? milk : water, 0, 0.34, 0, 0.217, 0.67, 0.192);
    ring(jug, "#d0dbe0", 0, 0.68, 0, 0.214, 0.016, true);
    ring(jug, "#bdcdd4", -0.2, 0.34, 0, 0.207, 0.024);
    const stream = cyl(dish, material, 0, 0, 0, 0.051, 1, 0.069, 14);
    return { jug, stream };
  });
  const spoon = group(dish),
    silver = mat("#e3e6eb", 0.75, 0.19);
  ball(spoon, silver, 0, 0, 0, 0.151, 0.238, 0.053);
  cyl(spoon, silver, 0, 0.639, 0, 0.024, 1.067, 0.041);
  ball(spoon, silver, 0, 1.17, 0, 0.066, 0.145, 0.037);
  const chips = new T.MeshPhysicalMaterial({
    color: "#cfeaff",
    roughness: 0.09,
    transparent: true,
    opacity: 0.78,
  });
  const drops = [...Array(54)].map((_, i) => {
    const type = i < 34 ? 0 : i < 48 ? 1 : 2;
    const object =
      type === 2
        ? box(dish, chips, 0, 0, 0, 0.19, 0.19, 0.192, 0.031)
        : ball(
            dish,
            type === 1 ? "#b96830" : "#fffdf3",
            0,
            0,
            0,
            type ? 0.055 : 0.014,
            type ? 0.04 : 0.015,
            type ? 0.089 : 0.013,
          );
    return { type, object };
  });
  const flecks = instances(dish, new T.OctahedronGeometry(1), 560, (m, i) => {
    const a = i * 2.4,
      r = 0.85 * Math.sqrt(i / 560);
    m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    m.scale.set(0.013, 0.006, 0.008);
    m.rotation.y = a;
    return ["#f5dfaf", "#dbba78", "#fff4d8"][i % 3];
  });
  const foam = Array.from({ length: 30 }, (_, i) =>
    ball(dish, milk, 0, 0, 0, 0.009 + 0.014 * Math.abs(Math.sin(i))),
  );
  return (u: number) => {
    const soak = ease(u, 0.062, 0.235),
      white = ease(u, 0.23, 0.356),
      turn = ease(u, 0.702, 0.945) * tau * 2.4;
    cereal.scale.y = 1 - 0.386 * soak;
    cereal.rotation.y = turn * 0.63;
    flecks.visible = soak > 0.95;
    flecks.rotation.y = turn;
    flecks.position.y = 0.606 + 0.023 * white;
    surface.visible = soak > 0;
    surface.position.y = 0.511 + 0.094 * soak + 0.023 * white;
    surface.scale.setScalar(0.49 + 0.51 * soak);
    mix.opacity = 0.5 + white * 0.45;
    mix.color.copy(water.color).lerp(new T.Color("#efddb1"), white);
    spouts.forEach(({ jug, stream }, i) => {
      const v = (u - (i ? 0.223 : 0.047)) / (i ? 0.136 : 0.177),
        s = i ? -1 : 1;
      jug.visible = v > 0 && v < 1;
      stream.visible = v > 0.12 && v < 0.91;
      if (!jug.visible) return;
      const tilt = ease(v, 0, 0.18) * (1 - ease(v, 0.86, 1));
      jug.position.set(
        s * (1.01 + 0.95 * (1 - tilt)),
        1.836 + 1.8 * (1 - tilt),
        0,
      );
      jug.rotation.z = s * tilt * 1.86;
      const y = jug.position.y - 0.191;
      stream.position.set(s * 0.319, (y + 0.612) / 2, 0);
      stream.scale.set(tilt, y - 0.61, tilt);
    });
    drops.forEach(({ type, object }, i) => {
      const v = (u - cues[type + 3] - (0.048 * ((i * 11) % 17)) / 17) / 0.056;
      object.visible = v > 0 && (type !== 0 || v < 1.04);
      if (!object.visible) return;
      const a = i * 2.4 + turn * (type === 1 ? 0.85 : 0.66),
        r = 0.19 + (0.566 * ((i * 13) % 23)) / 23;
      object.position.set(
        Math.cos(a) * r,
        0.644 +
          1.71 * (1 - clamp(v) ** 2) +
          0.071 *
            Math.max(0, Math.sin((v - 1) * pi)) *
            Math.exp(-Math.max(v - 1, 0) * 3),
        Math.sin(a) * r,
      );
      object.rotation.set(i * 0.78 + Math.min(v, 1) * 2, a, 0.22);
    });
    foam.forEach((bead, i) => {
      bead.visible = white > 0.15;
      bead.position.set(
        0.84 * Math.cos(i * 2.4 + turn),
        0.634,
        0.84 * Math.sin(i * 2.4 + turn),
      );
    });
    spoon.visible = u > 0.68 && u < 0.982;
    spoon.position.set(
      Math.cos(turn) * 0.435,
      0.55 + 1.83 * (1 - ease(u, 0.68, 0.723) + ease(u, 0.938, 0.982)),
      Math.sin(turn) * 0.435,
    );
    spoon.rotation.set(0.21 * Math.sin(turn), turn, -0.32);
  };
}
export function sweeping(p: Node, c: string) {
  const brush = group(p),
    bristles = group(brush);
  const floor = surface("wood", "#95634b", 4);
  box(p, floor, 0, -0.08, 0, 4.94, 0.12, 2.38);
  const debris = Array.from({ length: 76 }, (_, i) =>
    ball(
      p,
      i % 2 ? "#edcd90" : "#493627",
      0,
      0.016,
      0,
      0.018 + (i % 7) * 0.004,
      0.018,
      0.024,
    ),
  );
  for (let i = 0; i < 75; i++) {
    const a = i * 2.4,
      r = 0.47 * Math.sqrt(i / 75);
    line(
      bristles,
      i % 2 ? "#d6a057" : "#906229",
      0.013,
      [r * Math.sin(a), 0, r * Math.cos(a)],
      [0.17 * Math.sin(a), 1.32, 0.17 * Math.cos(a)],
      [0.074 * Math.sin(a), 2.41, 0.074 * Math.cos(a)],
    );
  }
  cyl(brush, c, 0, 1.92, 0, 0.12, 0.36, 0.15);
  return (t: number, u: number) => {
    const stroke = Math.min(2.9999, 3 * u),
      i = Math.floor(stroke),
      v = stroke - i,
      pass = ease(v, 0, 0.65),
      lift = Math.sin(pi * clamp((v - 0.65) / 0.35));
    brush.position.set(
      -1.42 + i * 0.947 + 1.26 * pass - 0.313 * ease(v, 0.65, 1),
      0.022 + 0.19 * lift,
      0,
    );
    brush.rotation.z = 0.062 + 0.18 * lift;
    bristles.scale.x = 1 + 0.22 * Math.sin(pi * pass);
    debris.forEach((d, n) => {
      const x = -1.38 + (2.55 * ((n * 41) % 79)) / 79,
        edge = -1.35 + 0.947 * i + pass * 1.14;
      d.position.x = Math.max(x, edge + 0.26 * Math.sin(n) * 0.39);
      d.position.z = 0.36 * Math.sin(n * 2.4) * (1 - 0.67 * u);
      d.position.y =
        0.016 +
        0.067 * Math.max(0, 1 - Math.abs(edge - x) * 6) * Math.abs(Math.cos(n));
      d.visible = u < 0.935 + n * 0.0007;
    });
  };
}
export function engine(p: Node, c: string, redraw: () => void) {
  const body = group(p),
    fallback = group(body);
  box(fallback, "#32383a", 0, 0.83, 0, 2.21, 1.49, 1.41, 0.08);
  box(fallback, c, 0, 1.49, 0, 2.33, 0.27, 1.51, 0.08);
  new GLTFLoader().load(
    "/gift-assets/engine.gltf",
    ({ scene }) => {
      if (!p.parent) {
        free(scene);
        return;
      }
      fallback.visible = false;
      scene.scale.setScalar(3.1);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.castShadow = o.receiveShadow = true;
          if ("transmission" in o.material) o.material.transmission = 0;
          if (o.material.name === "portable_generator") {
            o.material.onBeforeCompile = (
              shader: T.WebGLProgramParametersWithUniforms,
            ) => {
              shader.uniforms.tank = { value: new T.Color(c) };
              shader.fragmentShader =
                "uniform vec3 tank;\n" +
                shader.fragmentShader.replace(
                  "#include <map_fragment>",
                  "#include <map_fragment>\n if(diffuseColor.r>diffuseColor.b*2.5 && diffuseColor.g>diffuseColor.b*1.5)diffuseColor.rgb=tank*diffuseColor.r;",
                );
            };
          }
        }
      });
      body.add(scene);
      redraw();
    },
    undefined,
    () => {},
  );
  const anchor = new T.Vector3(-0.62, 0.91, 0.91);
  const rope = cyl(body, "#eee0c8", 0, 0, 0, 0.016, 1);
  const handle = group(body);
  box(handle, "#202225", 0, 0, 0, 0.376, 0.085, 0.097, 0.033);
  const led = light("#281d18");
  ball(body, led, 0.81, 1.29, 0.894, 0.046);
  const bulb = light("#443c2a");
  for (const side of [-1, 1]) {
    cyl(p, "#39372d", side * 1.47, 1.16, -0.72, 0.033, 2.31);
    ball(p, bulb, side * 1.47, 2.32, -0.72, 0.135);
  }
  return (t: number, u: number) => {
    const pull = ease(u, 0.03, 0.32) * (1 - ease(u, 0.32, 0.54));
    const run = u >= 0.48;
    body.position.y = run ? 0.009 * Math.sin(t * 72) : 0;
    body.rotation.z = run ? 0.003 * Math.sin(t * 53) : 0;
    handle.position
      .copy(anchor)
      .add(new T.Vector3(-0.61 * pull, 0.16 + 1.08 * pull, 0.19 * pull));
    rope.position.lerpVectors(anchor, handle.position, 0.5);
    const delta = handle.position.clone().sub(anchor);
    rope.scale.y = delta.length();
    rope.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      delta.normalize(),
    );
    led.color.set(run ? "#65ffd6" : "#401917");
    bulb.color.set(run ? "#ffedac" : "#473c29");
  };
}
