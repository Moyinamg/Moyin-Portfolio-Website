import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rooms, type Parcel } from "@shared/gifts";
import { model } from "./models";
import {
  group,
  box,
  ring,
  light,
  mesh,
  cyl,
  mat,
  tex,
  pi,
  tau,
  gold,
  ink,
  free,
  label,
  cream,
  teal,
} from "./shapes";

function atrium(scene: T.Scene) {
  const sky = tex(2048, 1024, (c) => {
    const g = c.createLinearGradient(0, 150, 0, 540);
    for (const [k, v] of Object.entries({
      0: "#101d3c",
      0.51: "#447480",
      0.77: "#efa179",
      0.94: "#ffdd99",
      1: "#a15246",
    }))
      g.addColorStop(+k, v);
    c.fillStyle = g;
    c.fillRect(0, 0, 2048, 1024);
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(0, 1024);
      for (let i = 0; i <= 2048; i++) {
        const ridge =
          9 * Math.sin(i * 0.039) +
          3 * Math.cos(i * 0.112) +
          1.1 * Math.sin(0.42 * i);
        c.lineTo(i, 508 + j * 15 + ridge + 14 * Math.cos(i * 0.021 + j));
      }
      c.lineTo(2048, 1024);
      c.fillStyle = ["#a86859", "#6b4951", "#263543"][j];
      c.fill();
    }
  });
  const dome = mesh(
    scene,
    new T.SphereGeometry(60, 64, 48),
    new T.MeshBasicMaterial({ side: T.BackSide, map: sky }),
    0,
    0,
    0,
  );
  dome.castShadow = false;
  const stone = mat("#243e48", 0.37, 0.27),
    gilt = mat(gold, 0.77, 0.23),
    strip = light("#ffe7a8");
  const floor = cyl(scene, stone, 0, -0.19, 0, 14, 0.22, 14, 96);
  floor.receiveShadow = true;
  for (const r of [3, 3.12, 6, 11.7])
    ring(scene, gilt, 0, -0.08, 0, r, 0.024, true);
  const portals: T.Object3D[] = [];
  for (let i = 0; i < rooms.length; i++) {
    const axis = group(scene);
    axis.rotation.y = (i * tau) / 7;
    const bay = group(axis, 0, 0, -9);
    const trim = light(
      [gold, "#ffd577", teal, "#ffc0aa", "#81e7b2", "#ebf5ff", "#ff8762"][i],
    );
    for (const s of [-1, 1]) {
      if (i === 5) {
        for (let j = 0; j < 4; j++) {
          const rail = group(bay, s * (3.35 - j * 0.18), 0, -0.8 - j * 0.77);
          box(rail, trim, 0, 1.5, 0, 0.055, 3, 0.048).rotation.z = 0.19 * s;
          box(rail, trim, -s * 1.66, 3, 0, 2.78, 0.038, 0.04);
        }
      } else if (i === 2 || i === 3) {
        const plant = group(bay, s * 3.14, 0.07, -0.32);
        cyl(plant, gilt, 0, 0.33, 0, 0.43, 0.7, 0.29);
        for (let j = 0; j < 12; j++) {
          const leaf = group(plant, 0, 0.651);
          leaf.rotation.y = j * 2.4;
          leaf.rotation.x = 0.13 + j * 0.09;
          const length = 0.84 + 0.22 * Math.cos(j * 3);
          mesh(
            leaf,
            new T.SphereGeometry(1, 9, 8),
            j % 2 ? "#22554c" : "#629c64",
            0,
            length,
            0,
          ).scale.set(0.116, length, 0.037);
        }
      } else if (i === 4) {
        for (let j = 0; j < 9; j++)
          box(
            bay,
            j % 2 ? trim : gilt,
            s * 3.14,
            0.3 + j * 0.26,
            -0.2,
            0.65,
            0.052,
            0.061,
          ).rotation.z = j % 2 ? 0.62 : -0.62;
      }
      const side = group(bay, s * 4.41, 0, -1.31);
      for (let j = 0; j < 6; j++) {
        const x = s * (j * 0.142 - 0.38);
        box(side, stone, x, 3, 0.13 * Math.cos(j), 0.139, 6, 1.95);
        box(
          side,
          j === 0 ? strip : gilt,
          x,
          3,
          1.06 + 0.13 * Math.cos(j),
          0.026,
          6,
          0.035,
        );
      }
      for (let j = 0; j < 4; j++) {
        const h = 1.2 + 1.5 * Math.abs(Math.cos(j * 4 + i));
        const x = s * (2.34 + 0.33 * j);
        cyl(bay, gilt, x, 6 - h / 2, -1.7, 0.012, h);
        cyl(bay, strip, x, 5.64 - h, -1.7, 0.045, 0.74);
      }
    }
    for (let j = 0; j < 3; j++) {
      const arch = group(bay, 0, 1, -1.3 - j * 0.44);
      const r = 3.98 - j * 0.22;
      mesh(arch, new T.TorusGeometry(r, 0.14, 10, 60, pi), stone, 0, 0, 0);
      mesh(
        arch,
        new T.TorusGeometry(r, 0.024, 8, 60, pi),
        j ? gilt : trim,
        0,
        0,
        0.14,
      );
      for (const s of [-1, 1]) cyl(arch, stone, s * r, 0.0, 0, 0.14, 2);
    }
    const sign = label(
      bay,
      rooms[i].toUpperCase(),
      0,
      3.56,
      -1.45,
      2.25,
      0.36,
      ink,
      cream,
    );
    sign.userData.room = i;
    portals.push(sign);
    cyl(bay, ink, 0, 0.015, 0, 3, 0.19, 3.12, 84);
    cyl(bay, stone, 0, 0.15, 0, 2.86, 0.095, 2.92, 84);
    for (const r of [2.5, 2.79, 3])
      ring(
        bay,
        r === 2.79 ? trim : gilt,
        0,
        r === 3 ? 0.11 : 0.195,
        0,
        r,
        0.019,
        true,
      );
  }
  const shadow = tex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, "#050404eb");
    g.addColorStop(1, "#05040400");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  return { portals, shadow };
}

export function gallery(canvas: HTMLCanvasElement, visit: (r: number) => void) {
  const gl = canvas.getContext("webgl2", {
    antialias: !matchMedia("(pointer:coarse)").matches,
  });
  if (!gl) throw Error("WebGL unavailable");
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    info &&
    /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const r = new T.WebGLRenderer({ canvas, context: gl, alpha: false });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(38, 1, 0.062, 90);
  const small = !!software || matchMedia("(pointer:coarse)").matches;
  const env = new RoomEnvironment(),
    pm = new T.PMREMGenerator(r),
    ref = pm.fromScene(env, 0.03, 0.1, 100, { size: small ? 64 : 128 });
  env.dispose();
  pm.dispose();
  scene.environment = ref.texture;
  const { portals, shadow } = atrium(scene);
  const pivot = group(scene),
    stage = group(pivot, 0, 0.21, -9),
    turn = group(stage);
  const shade = mesh(
    stage,
    new T.PlaneGeometry(4.85, 3.8),
    new T.MeshBasicMaterial({
      map: shadow,
      transparent: true,
      depthWrite: false,
    }),
    0,
    0.002,
    0,
  );
  shade.rotation.x = -pi / 2;
  shade.castShadow = false;
  const sun = new T.DirectionalLight("#ffe1bd", 2.12),
    rim = new T.DirectionalLight("#93ffff", 1.45);
  stage.add(sun, sun.target, rim, rim.target);
  sun.position.set(3, 5, 4);
  rim.position.set(-2, 4, -3);
  r.shadowMap.enabled = !small;
  sun.castShadow = !small;
  Object.assign(sun.shadow.camera, {
    left: -3,
    right: 3,
    top: 4,
    bottom: -3,
    near: 0.1,
    far: 14,
  });
  sun.shadow.normalBias = 0.022;
  sun.shadow.mapSize.set(1024, 1024);
  const hemi = new T.HemisphereLight("#fff2e4", "#e49265", 1.13);
  scene.add(hemi);
  const specks = new T.BufferGeometry();
  specks.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 420 }, (_, i) =>
        i % 3 === 1 ? Math.random() * 5 : Math.random() * 7 - 3.5,
      ),
      3,
    ),
  );
  const dust = new T.Points(
    specks,
    new T.PointsMaterial({
      size: 0.023,
      color: gold,
      transparent: true,
      opacity: 0.76,
    }),
  );
  stage.add(dust);
  let dirty = true;
  let current = "",
    motion: ReturnType<typeof model> | undefined,
    opts: Parcel,
    angle = -0.34,
    to = 0,
    zoom = 1,
    walk = 0,
    side = 0,
    pitch = 0,
    rotation = 0,
    door = false,
    start = -10,
    clock = 0,
    still = false;
  let quality = software
      ? 0.56
      : Math.min(small ? 1.15 : 1.55, devicePixelRatio),
    last = 0,
    w = 0,
    h = 0,
    slow = 0,
    raf = 0;
  function resize() {
    dirty = true;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    portals.forEach((o) => (o.visible = w >= 850));
    r.setPixelRatio(quality);
    r.setSize(w, h, false);
    cam.setViewOffset(
      w,
      h,
      w >= 850 ? -w * 0.153 : 0,
      w < 850 ? h * 0.068 : h * 0.046,
      w,
      h,
    );
  }
  function update(room: number, p: Parcel, reduced: boolean, opened: boolean) {
    dirty = true;
    opts = p;
    still = reduced;
    door = opened;
    const a = (room * tau) / 7;
    if (pivot.rotation.y !== a) {
      pivot.rotation.y = a;
      to = a;
      angle = a + Math.atan2(Math.sin(angle - a), Math.cos(angle - a));
      side = walk = 0;
    }
    const key = [p.kind, p.finish, p.interior, p.rims, p.plate, p.name].join(
      "|",
    );
    if (current === key) return;
    current = key;
    start = -10;
    zoom = 1;
    pitch = rotation = 0;
    for (const child of [...turn.children]) free(child);
    const wrap = group(turn),
      root = group(wrap);
    motion = model(root, p);
    motion(0, 0, false);
    const bounds = new T.Box3().setFromObject(root),
      size = bounds.getSize(new T.Vector3()),
      center = bounds.getCenter(new T.Vector3());
    const scale = Math.min(
      3 / size.y,
      (p.kind === "amg" ? 4.81 : 3.65) / Math.max(size.x, size.z),
    );
    wrap.scale.setScalar(scale);
    wrap.position.set(
      -center.x * scale,
      -bounds.min.y * scale,
      -center.z * scale,
    );
  }
  function frame(ms: number) {
    raf = requestAnimationFrame(frame);
    if (
      document.hidden ||
      !motion ||
      ms - last < (software ? 220 : still ? 95 : small ? 32 : 16)
    )
      return;
    const delta = (ms - last) / 1000;
    last = ms;
    if (delta > 0.052 && quality > 0.84 && ++slow > 20 && !still) {
      quality = Math.max(0.81, quality - 0.25);
      slow = 0;
      resize();
    }
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) resize();
    if (!h || !w || (still && !dirty && opts.kind !== "earth")) return;
    dirty = false;
    clock += Math.min(0.6, delta);
    const t = still ? 0 : clock,
      u = still
        ? start >= 0
          ? 0.49
          : 0
        : Math.min(1, Math.max(0, (clock - start) / 4.6));
    angle += (to - angle) * (still ? 1 : 1 - Math.exp(-delta * 6));
    const dark = opts.kind === "generator" && u > 0.075 && u < 0.4;
    scene.environmentIntensity = dark ? 0.1 : 0.91;
    sun.intensity = dark ? 0 : 2;
    rim.intensity = dark ? 0.2 : 1.48;
    hemi.intensity = dark ? 0.12 : 1;
    sun.color.set(opts.show === "Moonlight" ? "#aacaff" : "#ffe3bf");
    dust.rotation.y = t * 0.053;
    dust.position.y = opts.show === "Confetti" && u ? 3 - 5 * u : 0;
    dust.material.size = opts.show === "Confetti" ? 0.055 : 0.02;
    dust.material.color.set(opts.show === "Moonlight" ? teal : gold);
    turn.rotation.y = rotation + 0.094 * Math.sin(t * 0.53);
    motion(t, u, door);
    const baseDistance =
      w < 850
        ? Math.max(10.8, ((opts.kind === "amg" ? 7.8 : 6.2) * h) / w)
        : Math.max(9.2, (h / w) * 10);
    const distance = Math.min(12, baseDistance) / zoom + walk;
    cam.zoom = Math.min(1, 12 / baseDistance);
    cam.updateProjectionMatrix();
    const tilt =
      0.192 +
      pitch +
      (["island", "slippers", "garden", "garri"].includes(opts.kind)
        ? 0.306
        : 0) +
      (opts.kind === "island" ? 0.46 * Math.sin(pi * u) : 0);
    const y = 1.45 + distance * Math.sin(tilt);
    cam.position
      .set(
        side,
        y,
        -9 + distance * Math.cos(tilt) + Math.min(2, Math.abs(to - angle) * 2),
      )
      .applyAxisAngle(new T.Vector3(0, 1, 0), angle);
    cam.lookAt(-9 * Math.sin(angle), 1.45, -9 * Math.cos(angle));
    r.render(scene, cam);
  }
  raf = requestAnimationFrame(frame);
  const clamp = T.MathUtils.clamp;
  function move(x: number, y: number) {
    dirty = true;
    side = clamp(side + x, -4, 4);
    walk = clamp(walk + y, -2, 3);
  }
  function spin(x: number, y = 0) {
    dirty = true;
    rotation += x;
    pitch = clamp(pitch + y, -0.14, 0.82);
  }
  function magnify(n: number) {
    dirty = true;
    zoom = clamp(zoom * n, 0.84, 1.9);
  }
  let x = 0,
    y = 0,
    travel = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    x = e.clientX;
    y = e.clientY;
    travel = 0;
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      const dx = e.clientX - x,
        dy = e.clientY - y;
      travel += Math.abs(dx) + Math.abs(dy);
      spin(dx * 0.012, dy * 0.005);
      x = e.clientX;
      y = e.clientY;
    }
  };
  canvas.onpointerup = (e) => {
    if (travel > 6) return;
    const rect = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) * 2) / w - 1,
        1 - ((e.clientY - rect.top) * 2) / h,
      ),
      cam,
    );
    const item = ray.intersectObjects(portals.filter((o) => o.visible))[0];
    if (item && (item.object.userData.room * tau) / 7 !== to)
      visit(item.object.userData.room);
  };
  canvas.onwheel = (e) => {
    if (e.ctrlKey) return;
    e.preventDefault();
    magnify(e.deltaY < 0 ? 1.08 : 0.925);
  };
  return {
    update,
    spin,
    move,
    magnify,
    reveal() {
      dirty = true;
      start = still && start >= 0 ? -10 : clock;
    },
    reset() {
      dirty = true;
      zoom = 1;
      side = walk = pitch = rotation = 0;
    },
    dispose() {
      cancelAnimationFrame(raf);
      sun.shadow.dispose();
      ref.dispose();
      free(scene);
      r.dispose();
      canvas.onwheel =
        canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
          null;
    },
  };
}
