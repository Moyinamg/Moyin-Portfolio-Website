import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import express from "express";
import type { ReplitConnectors } from "@replit/connectors-sdk";
import type { InsertContactSubmission } from "@shared/schema";
import { sendContactEmail } from "./email";
import { registerRoutes } from "./routes";
import { storage } from "./storage";

const submission: InsertContactSubmission = {
  name: "Test Visitor",
  email: "visitor@example.com",
  message: "I would like to discuss a project.",
};

function makeConnector(status: number) {
  const calls: Array<{ connectorName: string; path: string; method?: string }> = [];
  const connector: Pick<ReplitConnectors, "proxy"> = {
    proxy: async (connectorName, path, options) => {
      calls.push({ connectorName, path, method: options?.method });
      return new Response("", { status });
    },
  };

  return { connector, calls };
}

function makeFailingConnector(): Pick<ReplitConnectors, "proxy"> {
  return {
    proxy: async () => {
      throw new Error("Resend is unavailable");
    },
  };
}

async function startContactServer(
  emailSender: typeof sendContactEmail,
) {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  const server = await registerRoutes(app, emailSender);

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  assert.ok(address && typeof address !== "string");

  return {
    url: `http://127.0.0.1:${address.port}/api/contact`,
    close: () => new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    }),
  };
}

async function postContact(
  url: string,
  body: unknown = submission,
  headers: Record<string, string> = {},
) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("POST /api/contact email delivery", () => {
  let contactServer: Awaited<ReturnType<typeof startContactServer>> | undefined;

  afterEach(async () => {
    await contactServer?.close();
    contactServer = undefined;
  });

  it("returns success after Resend accepts the email", async () => {
    const mock = makeConnector(202);
    contactServer = await startContactServer((data) =>
      sendContactEmail(data, mock.connector),
    );
    const before = await storage.getContactSubmissions();

    const response = await postContact(contactServer.url);
    const body = await response.json();
    const after = await storage.getContactSubmissions();

    assert.equal(response.status, 201);
    assert.deepEqual(body, { message: "Message sent" });
    assert.equal(after.length, before.length + 1);
    assert.equal((await fetch(contactServer.url)).status, 405);
    assert.deepEqual(mock.calls, [
      { connectorName: "resend", path: "/emails", method: "POST" },
    ]);
  });

  it("silently accepts honeypot submissions without sending or storing them", async () => {
    const mock = makeConnector(202);
    contactServer = await startContactServer((data) =>
      sendContactEmail(data, mock.connector),
    );
    const before = await storage.getContactSubmissions();

    const response = await postContact(contactServer.url, {
      ...submission,
      website: "https://spam.example",
    });
    const body = await response.json();
    const after = await storage.getContactSubmissions();

    assert.equal(response.status, 201);
    assert.deepEqual(body, { message: "Message sent" });
    assert.deepEqual(mock.calls, []);
    assert.equal(after.length, before.length);
  });

  it("limits each IP to five contact submissions per 15 minutes", async () => {
    const mock = makeConnector(202);
    contactServer = await startContactServer((data) =>
      sendContactEmail(data, mock.connector),
    );

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await postContact(contactServer.url);
      assert.equal(response.status, 201);
    }

    const limitedResponse = await postContact(contactServer.url);
    const limitedBody = await limitedResponse.json();

    assert.equal(limitedResponse.status, 429);
    assert.equal(limitedResponse.headers.get("retry-after"), "900");
    assert.deepEqual(limitedBody, {
      error: "Too many contact submissions",
      message: "Too many messages have been sent from your network. Please wait a few minutes before trying again.",
    });
    assert.equal(mock.calls.length, 5);

    const otherIpResponse = await postContact(
      contactServer.url,
      submission,
      { "x-forwarded-for": "203.0.113.10" },
    );
    assert.equal(otherIpResponse.status, 201);
    assert.equal(mock.calls.length, 6);
  });

  for (const [scenario, connector] of [
    ["a non-success response", makeConnector(503).connector],
    ["a connector exception", makeFailingConnector()],
  ] as const) {
    it(`returns a clear delivery error and does not claim success after ${scenario}`, async () => {
      contactServer = await startContactServer((data) =>
        sendContactEmail(data, connector),
      );
      const before = await storage.getContactSubmissions();

      const response = await postContact(contactServer.url);
      const body = await response.json();
      const after = await storage.getContactSubmissions();

      assert.equal(response.status, 502);
      assert.deepEqual(body, {
        error: "Email delivery failed",
        message: "Your message could not be delivered right now. Please try again or use the Email link.",
      });
      assert.notEqual(body.message, "Message sent");
      assert.equal(after.length, before.length);
    });
  }
});
