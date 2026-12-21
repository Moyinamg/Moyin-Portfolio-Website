import { estateTour } from "./estateTour";
import { destination, furnish } from "./destinations";
import { lighting, carvedBowls } from "./materials";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { type Parcel } from "@shared/gifts";
import { colors, group, mesh, free, tex, pi } from "./shapes";
import { model } from "./models";
import { goat, breakfast, roses } from "./estate";

export function gallery(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: !matchMedia("(pointer:coarse)").matches,
  });
  if (!gl) throw Error("WebGL unavailable");
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const cpu =
    info &&
    /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const small = cpu || matchMedia("(pointer:coarse)").matches;
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.03, 62);
  const pm = new T.PMREMGenerator(renderer),
    studio = new RoomEnvironment();
  const env = pm.fromScene(studio, 0.015, 0.1, 100, { size: small ? 64 : 128 });
  pm.dispose();
  studio.dispose();
  scene.environment = env.texture;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const sun = new T.DirectionalLight("#ffe0ae", 3),
    rim = new T.DirectionalLight("#ffdc9b", 3),
    fill = new T.HemisphereLight("#fff6ec", "#765641", 0.84);
  sun.position.set(-4, 6, 3);
  rim.position.set(2, 3, -4);
  scene.add(sun, rim, fill);
  renderer.shadowMap.enabled = !cpu;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -4,
    right: 4,
    top: 4,
    bottom: -4,
    far: 18,
  });
  sun.shadow.normalBias = 0.014;
  sun.shadow.mapSize.setScalar(small ? 512 : 1024);
  const plane = mesh(
    scene,
    new T.PlaneGeometry(24, 24),
    new T.ShadowMaterial({ opacity: 0.39 }),
    0,
    0,
    0,
  );
  plane.rotation.x = -pi / 2;
  plane.castShadow = false;
  const table = group(scene);
  const map = tex(256, 256, (c) => {
    const a = c.createRadialGradient(128, 128, 6, 128, 128, 128);
    a.addColorStop(0, "#160b05ed");
    a.addColorStop(0.54, "#160b0599");
    a.addColorStop(1, "#160b0500");
    c.fillStyle = a;
    c.fillRect(0, 0, 256, 256);
  });
  const shadow = mesh(
    table,
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ transparent: true, map, depthWrite: false }),
    0,
    0.003,
    0,
  );
  shadow.rotation.x = -pi / 2;
  shadow.castShadow = false;
  const root = group(table);
  const ribbons = group(scene);
  // Only the explicit Confetti presentation uses this short ribbon fall.
  for (let i = 0; i < 38; i++) {
    const ribbon = mesh(
      ribbons,
      new T.PlaneGeometry(0.034, 0.096),
      new T.MeshBasicMaterial({
        color: ["#d1a253", "#ffebc2", "#698967"][i % 3],
        side: T.DoubleSide,
      }),
      2.58 * Math.sin(i * 81),
      0,
      Math.cos(i * 21) + 1,
    );
    ribbon.castShadow = false;
  }
  let animation: ReturnType<typeof model> | undefined,
    key = "",
    p: Parcel,
    reduced = false,
    doors = false,
    dirty = true,
    active = false;
  const redraw = () => {
    dirty = true;
  };
  const lights = lighting(scene, env.texture, redraw);
  let spin = 0,
    tilt = 0,
    zoom = 1,
    x = 0,
    z = 0,
    raf = 0,
    last = 0,
    t = 0,
    reveal = -20,
    arrive = 0,
    w = 0,
    h = 0,
    slow = 0,
    ratio = cpu ? 0.56 : Math.min(devicePixelRatio, small ? 1.25 : 1.65);
  const clamp = T.MathUtils.clamp;
  function reset() {
    x = z = tilt = spin = 0;
    zoom = 1;
    dirty = true;
  }
  let browsing = false,
    stop = 0,
    guided = false,
    stopAt = 0,
    started = 0,
    skip = false;
  let villaView: ReturnType<typeof estateTour> | undefined;
  function update(room: number, o: Parcel, still: boolean, open: boolean) {
    if (browsing !== (room === 0)) {
      reset();
      arrive = t;
      performanceAudio = undefined;
      reveal = -20;
    }
    browsing = room === 0;
    active = true;
    dirty = true;
    reduced = still;
    if (doors !== open) arrive = t - 1;
    doors = open;
    p = o;
    const id = [
      o.kind,
      o.kind === "island" || o.kind === "house" ? room : "",
      o.finish,
      o.name,
      o.interior,
      o.rims,
      o.plate,
    ].join("|");
    if (key === id) return;
    if (key.startsWith(o.kind + "|") && !still)
      canvas.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 340 });
    for (const c of [...root.children]) free(c);
    if (!key.startsWith(o.kind + "|")) {
      reset();
      arrive = t;
      performanceAudio = undefined;
      reveal = -20;
    }
    key = id;
    const wrap = group(root),
      base = group(wrap);
    const seaside = o.kind === "island" || o.kind === "house";
    animation = seaside
      ? destination(
          base,
          o.kind === "island",
          colors[o.finish],
          !browsing,
          o.name,
        )
      : o.kind === "goat"
        ? goat(base, o)
        : o.kind === "garri"
          ? breakfast(base, o, !!small)
          : o.kind === "garden"
            ? roses(base, o)
            : model(base, o, redraw);
    if (seaside || o.kind === "goat")
      furnish(base, o.kind, () => active && wrap.parent === root, redraw);
    lights.set(o.kind);
    base.traverse((node) => {
      if (
        node instanceof T.Mesh &&
        node.material instanceof T.MeshStandardMaterial
      )
        node.material.userData.onReady = redraw;
    });
    if (o.kind === "garri")
      carvedBowls(base, () => active && wrap.parent === root, redraw);
    animation(0, 0, doors);
    const bb = new T.Box3().setFromObject(base),
      size = bb.getSize(new T.Vector3()),
      mid = bb.getCenter(new T.Vector3());
    villaView =
      p.kind === "house" && !browsing ? estateTour(base, redraw) : undefined;
    const custom = [
      "broom",
      "generator",
      "garden",
      "amg",
      "garri",
      "goat",
    ].includes(p.kind);
    if (!custom && !seaside) {
      const k = Math.min(2.5 / size.y, 3.5 / Math.max(size.x, size.z));
      wrap.scale.setScalar(k);
      wrap.position.set(-mid.x * k, -bb.min.y * k, -mid.z * k);
    }
    const car = p.kind === "amg",
      animal = p.kind === "goat";
    shadow.scale.set(
      car ? 3.7 : animal ? 2.2 : 4,
      car ? 6.6 : animal ? 3.6 : 3.6,
      1,
    );
    shadow.visible = p.kind !== "garden" && !seaside;
    plane.visible = !seaside;
    shadow.rotation.z = car ? -0.78 : animal ? -1.05 : 0;
    scene.environmentIntensity = car ? 0.87 : 0.38;
    sun.intensity = car ? 1.1 : 2.15;
    rim.intensity = animal ? 3 : 1.9;
  }
  // Avoid queuing costly software frames behind an unfinished render.
  let pending: WebGLSync | null = null;
  const context = gl;
  let performanceAudio: HTMLAudioElement | undefined;
  function draw(ms: number) {
    raf = requestAnimationFrame(draw);
    if (
      !active ||
      !animation ||
      document.hidden ||
      ms - last < (cpu ? 125 : small ? 32 : 16)
    )
      return;
    if (pending) {
      if (context.clientWaitSync(pending, 0, 0) === context.TIMEOUT_EXPIRED)
        return;
      context.deleteSync(pending);
      pending = null;
    }
    const dt = (ms - last) / 1000;
    last = ms;
    if (!reduced && dt > 0.055 && ++slow === 24 && ratio > 1) {
      ratio = 1;
      w = 0;
    }
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      dirty = true;
    }
    if (!dirty && reduced && p.kind !== "earth") return;
    if (
      !dirty &&
      (cpu ||
        [
          "broom",
          "generator",
          "garri",
          "house",
          "necklace",
          "crown",
          "fan",
          "peacock",
          "slippers",
          "jet",
          "can",
          "keke",
          "drum",
        ].includes(p.kind)) &&
      !guided &&
      !(p.kind === "generator" && reveal > 0) &&
      t - arrive > 1.92 &&
      (reveal < 0 ||
        skip ||
        ms - started >
          (p.kind === "garri"
            ? 10400
            : p.kind === "island"
              ? 9500
              : p.kind === "amg"
                ? 7500
                : 6500)) &&
      !["goat", "garden", "earth", "fish", "butterfly", "fireworks"].includes(
        p.kind,
      )
    )
      return;
    dirty = false;
    t += Math.min(0.24, dt);
    const duration =
      p.kind === "garri"
        ? 10000
        : p.kind === "generator"
          ? 1600
          : p.kind === "island"
            ? 9000
            : p.kind === "amg"
              ? 7000
              : 5000;
    const progress =
      reveal < 0
        ? 0
        : skip
          ? 1
          : performanceAudio && !reduced && !performanceAudio.paused
            ? clamp(performanceAudio.currentTime / 5, 0, 1)
            : reduced
              ? [
                  "generator",
                  "broom",
                  "garri",
                  "necklace",
                  "fan",
                  "peacock",
                ].includes(p.kind)
                ? 1
                : 0.53
              : clamp((ms - started) / duration, 0, 1);
    const u = ["drum", "garri", "broom", "generator"].includes(p.kind)
      ? progress
      : T.MathUtils.smoothstep(progress, 0, 1);
    const car = p.kind === "amg",
      meal = p.kind === "garri",
      garden = p.kind === "garden",
      animal = p.kind === "goat";
    ribbons.visible = p.show === "Confetti" && !reduced && u > 0.03 && u < 1;
    if (ribbons.visible)
      ribbons.children.forEach((r, i) => {
        r.position.y = 4.3 + (i % 7) * 0.21 - 8 * u;
        r.rotation.set(i + 8 * u, i * 2 + 12 * u, u * 9);
      });
    const entrance = reduced ? 0 : Math.exp(-2.8 * (t - arrive));
    const arc = Math.sin(pi * u);
    if (car) {
      shadow.rotation.z =
        -0.78 - 0.49 * Math.sin(pi * clamp((u - 0.36) / 0.5, 0, 1));
      shadow.position.x = -0.38 * arc;
    } else shadow.position.x = 0;
    table.rotation.y = spin + (browsing ? -0.39 : 0.28) * entrance;
    animation(reduced ? 0 : t, u, doors);
    sun.color.set(p.show === "Moonlight" ? "#bedfff" : "#ffecd2");
    if (p.kind === "generator")
      renderer.toneMappingExposure = u < 0.48 ? 0.47 : 1.14;
    else renderer.toneMappingExposure = p.show === "Moonlight" ? 0.74 : 1;
    const villa = p.kind === "house",
      bay = p.kind === "island";
    const radius = bay
      ? Math.max(7.3, 9.25 / cam.aspect)
      : villa
        ? Math.max(6.94, 9.45 / cam.aspect)
        : car
          ? Math.max(7.8, 9.55 / cam.aspect)
          : meal
            ? Math.max(5.1, 6.6 / cam.aspect)
            : animal
              ? Math.max(7.65, 6.4 / cam.aspect)
              : garden
                ? cam.aspect < 0.8
                  ? 7
                  : 5.7
                : Math.max(7.4, 7.3 / cam.aspect);
    const dist =
      (radius *
        (1 +
          (browsing ? 0.52 : 0.22) * entrance -
          (villa ? 0.71 : bay ? 0.24 : garden ? 0.38 : car ? -0.094 : 0.085) *
            arc)) /
        zoom +
      z;
    const pitch =
      (bay
        ? 0.427
        : villa
          ? 0.17
          : meal
            ? 0.39
            : garden
              ? 0.12
              : car
                ? 0.15
                : 0.109) +
      tilt +
      (bay ? 0.58 : villa ? -0.1 : meal ? 0.3 : car ? -0.072 : 0.05) * arc;
    const target = bay
      ? 0.65
      : villa
        ? 0.74 - 0.34 * arc
        : car
          ? 0.81
          : meal
            ? 0.61
            : animal
              ? 1.14
              : garden
                ? 0.76
                : 1.17;
    cam.position.set(
      x,
      target + dist * Math.sin(pitch),
      dist * Math.cos(pitch),
    );
    cam.lookAt(garden ? x * 0.82 : 0, target, 0);
    cam.fov = 32;
    cam.setViewOffset(
      w,
      h,
      0,
      browsing
        ? 0
        : h *
            (cam.aspect < 0.8
              ? car
                ? -0.032
                : animal
                  ? -0.007
                  : 0.015
              : h < 650
                ? 0.091
                : 0.036),
      w,
      h,
    );
    if (villaView) {
      table.rotation.y = 0;
      cam.clearViewOffset();
      villaView(
        cam,
        stop,
        guided && !reduced
          ? clamp((ms - stopAt) / (stop ? 3800 : 8200), 0, 1)
          : stop
            ? 0.5
            : 0,
        spin,
        tilt,
        zoom,
        x,
        z,
      );
    }
    renderer.render(scene, cam);
    if (cpu) pending = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
  }
  raf = requestAnimationFrame(draw);
  function turn(a: number, b = 0) {
    dirty = true;
    spin += a;
    tilt = clamp(tilt + b, -0.085, 0.7);
  }
  function magnify(f: number) {
    dirty = true;
    zoom = clamp(f * zoom, 0.8, 1.95);
  }
  function move(a: number, b: number) {
    dirty = true;
    x = clamp(x + a, -2.1, 2.1);
    z = clamp(z + b, -1.7, 2);
  }
  let px = 0,
    py = 0;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    px = e.clientX;
    py = e.clientY;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    const a = e.clientX - px,
      b = e.clientY - py;
    if (p.kind === "garden") move(-a * 0.009, b * 0.008);
    else turn(a * 0.01, b * 0.004);
    px = e.clientX;
    py = e.clientY;
  };
  canvas.onwheel = (e) => {
    if (!e.ctrlKey) {
      e.preventDefault();
      magnify(e.deltaY > 0 ? 0.91 : 1.1);
    }
  };
  return {
    update,
    spin: turn,
    reset,
    move,
    magnify,
    tour(index: number, play: boolean) {
      if (!reduced && stop !== index && villaView)
        canvas.animate(
          [{ filter: "brightness(.6)" }, { filter: "brightness(1)" }],
          { duration: 470 },
        );
      stop = index;
      guided = play;
      stopAt = performance.now();
      reset();
    },
    stop() {
      dirty = true;
      reveal = -20;
      performanceAudio = undefined;
    },
    skip() {
      dirty = true;
      skip = true;
      performanceAudio = undefined;
    },
    reveal(recording?: HTMLAudioElement) {
      performanceAudio = recording;
      dirty = true;
      started = performance.now();
      skip = false;
      reveal = t || 0.001;
    },
    dispose() {
      cancelAnimationFrame(raf);
      if (pending) context.deleteSync(pending);
      canvas.onwheel = canvas.onpointerdown = canvas.onpointermove = null;
      sun.shadow.dispose();
      active = false;
      lights.dispose();
      env.dispose();
      free(scene);
      renderer.dispose();
    },
  };
}
