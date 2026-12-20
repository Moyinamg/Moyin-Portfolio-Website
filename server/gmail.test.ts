import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { sendVercelEmail } from "./contact-mail";

test("production sends signed mail to the owner through Apps Script only", async (t) => {
  const env = process.env;
  const key = "ab".repeat(32);
  const url = "https://script.google.com/macros/s/example/exec";
  process.env = { ...env, VERCEL_ENV: "production", GMAIL_SCRIPT_URL: url,
    GMAIL_SCRIPT_SECRET: key, RESEND_API_KEY: "unused" };
  t.after(() => { process.env = env; });

  const props = new Map([["GMAIL_SCRIPT_SECRET", key]]);
  const sent: any[] = [];
  let quota = 10;
  // Execute the actual web app with local stand-ins for Google's services.
  const post = runInNewContext(readFileSync("deployment/Code.gs", "utf8") + "\ndoPost", {
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k: string) => props.get(k),
      setProperty: (k: string, v: string) => props.set(k, v),
    }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: {
      Charset: { UTF_8: "utf8" },
      base64Encode: (b: Buffer) => b.toString("base64"),
      computeHmacSha256Signature: (s: string, k: string) =>
        createHmac("sha256", k).update(s).digest(),
    },
    MailApp: { getRemainingDailyQuota: () => quota, sendEmail: (m: any) => sent.push(m) },
    ContentService: { MimeType: {}, createTextOutput: (s: string) => ({ setMimeType: () => s }) },
  });
  const run = (contents: string) => post({ postData: { contents } });
  const redirect = "https://script.googleusercontent.com/macros/echo?example=1";
  let result = "", request = "";
  const fetchMock = t.mock.method(globalThis, "fetch", async (input, options) => {
    if (String(input) === redirect) {
      assert.equal(options.body, undefined);
      assert.equal(options.redirect, "error");
      return new Response(result);
    }
    assert.equal(input, url);
    assert.equal(options.redirect, "manual");
    request = options.body;
    assert.ok(!request.includes(key));
    result = run(request);
    return Response.redirect(redirect, 302);
  });
  const data = { name: "Visitor", email: "visitor@example.org", message: "Hello Moyin 👋" };
  await sendVercelEmail(data);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "moyin817@gmail.com");
  assert.equal(sent[0].replyTo, data.email);
  assert.ok(sent[0].body.includes(data.message));
  assert.equal(JSON.parse(run(request)).accepted, null);
  props.delete("RECENT_IDS");
  assert.equal(JSON.parse(run(request.replace("Hello", "Other"))).accepted, null);
  quota = 0;
  await assert.rejects(sendVercelEmail(data));
  assert.equal(sent.length, 1);
  delete process.env.GMAIL_SCRIPT_SECRET;
  await assert.rejects(sendVercelEmail(data));
  assert.equal(fetchMock.mock.callCount(), 4);
  process.env.GMAIL_SCRIPT_SECRET = key;
  fetchMock.mock.mockImplementation(async () => Response.redirect("https://example.org", 302));
  await assert.rejects(sendVercelEmail(data), /Unexpected Gmail redirect/);
  fetchMock.mock.mockImplementation(async () => Response.json({ accepted: "other" }));
  await assert.rejects(sendVercelEmail(data));
});
