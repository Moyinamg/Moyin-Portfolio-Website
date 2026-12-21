import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { once } from "node:events";
import { runInNewContext } from "node:vm";
import app from "../api/index.js";
import { kinds, gifts } from "../shared/gifts.js";

test("gift gateway and Apps Script contract with in-memory Google service doubles", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  const url = "http://127.0.0.1:" + addr.port + "/api/gifts/";
  const request = globalThis.fetch;
  const key = "a".repeat(64),
    owner = "b".repeat(64);
  const db: Record<string, string> = { GIFT_SIGNING_KEY: key };
  const script = runInNewContext(
    readFileSync("deployment/GiftVault.gs", "utf8") + ";doPost",
    {
      ContentService: {
        MimeType: {},
        createTextOutput: (s: string) => ({ setMimeType: () => s }),
      },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperties: () => ({ ...db }),
          getProperty: (k: string) => db[k],
          setProperty: (k: string, v: string) => (db[k] = v),
        }),
      },
      LockService: {
        getScriptLock: () => ({ tryLock: () => true, hasLock: () => false }),
      },
      Utilities: {
        Charset: {},
        DigestAlgorithm: {},
        base64Encode: (b: Buffer) => b.toString("base64"),
        computeDigest: (_: unknown, v: string) =>
          createHash("sha256").update(v).digest(),
        computeHmacSha256Signature: (v: string, k: string) =>
          createHmac("sha256", k).update(v).digest(),
        newBlob: (v: string) => ({ getBytes: () => Buffer.from(v) }),
      },
    },
  );
  const post = (path: string, obj: unknown, token = "") =>
    request(url + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(obj),
    });
  const id = randomUUID();
  const parcel = {
    id,
    kind: "bear",
    answers: [
      { id: 0, answer: "Abuja" },
      { id: 1, answer: "Cassava" },
    ],
    ownerName: "Sunset",
    finish: "Coral",
    show: "Moonlight",
    sender: "hidden",
    anonymous: true,
    message: "hello",
    name: "",
    plate: "MOYIN AMG",
    interior: "Red",
    rims: "Gold",
  };
  assert.equal(kinds.length, 25);
  assert.equal(new Set(kinds.map((k) => gifts[k][0])).size, 25);
  for (const answers of [
    undefined,
    [],
    [parcel.answers[0]],
    [parcel.answers[0], parcel.answers[0]],
    [parcel.answers[0], { id: 1, answer: "Rice" }],
  ]) {
    assert.equal((await post("send", { ...parcel, answers })).status, 400);
  }
  assert.equal(
    (await post("send", { ...parcel, kind: "bag", finish: "Navy" })).status,
    400,
  );
  delete process.env.GIFT_SCRIPT_URL;
  assert.equal((await post("send", parcel)).status, 503);
  process.env.GIFT_SCRIPT_URL = "https://script.google.com/macros/s/test/exec";
  process.env.GIFT_OWNER_KEY = owner;
  process.env.GIFT_SIGNING_KEY = key;
  t.mock.method(
    globalThis,
    "fetch",
    async (_: unknown, opts: RequestInit) =>
      new Response(script({ postData: { contents: opts.body } })),
  );
  assert.equal((await request(url + "vault")).status, 404);
  assert.equal((await post("vault", { op: "list" })).status, 401);
  assert.equal((await post("vault/", { op: "list" }, key)).status, 401);
  assert.equal((await post("send", { op: "list" })).status, 400);
  assert.equal((await post("send", { ...parcel, opened: true })).status, 400);
  assert.equal(
    (await post("send", { ...parcel, finish: "Paint" })).status,
    400,
  );
  db.GIFT_SIGNING_KEY = "c".repeat(64);
  assert.equal((await post("send", parcel)).status, 503);
  db.GIFT_SIGNING_KEY = key;
  for (let i = 0; i < 2; i++) {
    const r = await post("send", parcel);
    assert.equal(r.status, 201);
    assert.deepEqual(await r.json(), { id });
  }
  assert.equal(
    (await post("send", { ...parcel, message: "changed" })).status,
    409,
  );
  const vault = async (op: string) => {
    const r = await post(
      "vault",
      op === "list" ? { op } : { op, id, value: true },
      owner,
    );
    assert.equal(r.status, 200);
    assert.match(r.headers.get("cache-control")!, /no-store/);
    return (await r.json()).items;
  };
  const items = await vault("list");
  assert.equal(items.length, 1);
  assert.equal(items[0].ownerName, "Sunset");
  assert.equal(items[0].answers, undefined);
  assert.equal(items[0].sender, "");
  assert.equal(items[0].opened, false);
  for (const op of ["opened", "favorite", "archived"])
    assert.equal((await vault(op))[0][op], true);
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await post("send", { ...parcel, id: randomUUID() })).status,
      201,
    );
  assert.equal(
    (await post("send", { ...parcel, id: randomUUID() })).status,
    429,
  );
  assert.equal((await vault("delete")).length, 5);
  assert.equal((await post("send", parcel)).status, 409);
});
