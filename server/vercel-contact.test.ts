import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import app from "../api/index.js";

test("Vercel contact stays private and requires provider acceptance", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  const oldKey = process.env.RESEND_API_KEY;
  const previousEnv = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "preview";
  t.after(() => {
    server.close();
    if (previousEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previousEnv;
    if (oldKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = oldKey;
  });
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const url = "http://127.0.0.1:" + address.port + "/api/contact";
  const request = globalThis.fetch;
  const data = {
    name: "Visitor",
    email: "guest@example.org",
    message: "A test inquiry.",
  };
  let accepted = false;
  const send = t.mock.method(globalThis, "fetch", async (endpoint, options) => {
    assert.equal(endpoint, "https://api.resend.com/emails");
    assert.equal(options.headers.Authorization, "Bearer test-only");
    const body = JSON.parse(options.body);
    assert.equal(body.reply_to, data.email);
    assert.ok(body.text.includes(data.message));
    return accepted
      ? Response.json({ id: "mock-id" })
      : new Response("private error", { status: 403 });
  });
  const post = (body: object) =>
    request(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  delete process.env.RESEND_API_KEY;
  assert.equal((await post({})).status, 400);
  assert.equal((await post(data)).status, 502);
  assert.equal(send.mock.callCount(), 0);
  process.env.RESEND_API_KEY = "test-only";
  const failure = await post(data);
  assert.equal(failure.status, 502);
  assert.doesNotMatch(await failure.text(), /private error|test-only/);
  accepted = true;
  const result = await post(data);
  assert.equal(result.status, 201);
  assert.equal(result.headers.get("cache-control"), "private, no-store");
  assert.deepEqual(await result.json(), { message: "Message sent" });
  assert.equal(send.mock.callCount(), 2);
  for (const method of ["GET", "HEAD"]) {
    const response = await request(url, { method });
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("cache-control"), "private, no-store");
    assert.equal(response.headers.get("allow"), "POST");
  }
});
