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

async function postContact(url: string) {
  return fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(submission),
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
    assert.deepEqual(mock.calls, [
      { connectorName: "resend", path: "/emails", method: "POST" },
    ]);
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
