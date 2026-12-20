import { createHmac, randomUUID } from "node:crypto";
import type { InsertContactSubmission } from "../shared/schema.js";

const recipient = "moyin817@gmail.com";
const sender = "MoyinAMG Portfolio <onboarding@resend.dev>";

export function contactMail(submission: InsertContactSubmission) {
  const safeName = submission.name
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, 100);
  return {
    from: sender,
    to: recipient,
    reply_to: submission.email,
    subject: `Portfolio message from ${safeName}`,
    text: [
      "New message from the MoyinAMG portfolio",
      "",
      `Name: ${submission.name}`,
      `Email: ${submission.email}`,
      "",
      "Message:",
      submission.message,
    ].join("\n"),
  };
}

export async function sendVercelEmail(submission: InsertContactSubmission) {
  if (process.env.VERCEL_ENV === "production") {
    return sendGmail(contactMail(submission));
  }
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) throw new Error("Email delivery unavailable");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(contactMail(submission)),
  });
  if (!response.ok || !(await response.json())?.id) {
    throw new Error("Email delivery failed");
  }
}

// The web app runs as the mailbox owner. Never send the shared key over HTTP.
async function sendGmail(mail: ReturnType<typeof contactMail>) {
  const endpoint = process.env.GMAIL_SCRIPT_URL?.trim() ?? "";
  const key = process.env.GMAIL_SCRIPT_SECRET?.trim() ?? "";
  if (
    !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint) ||
    !/^[a-f0-9]{64}$/i.test(key)
  ) throw new Error("Gmail delivery unavailable");

  const id = randomUUID();
  const payload = JSON.stringify({
    id, timestamp: Date.now(), subject: mail.subject,
    replyTo: mail.reply_to, body: mail.text,
  });
  const signature = createHmac("sha256", key).update(payload).digest("base64");
  const signal = AbortSignal.timeout(15000);
  let response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload, signature }),
    redirect: "manual",
    signal,
  });
  // ContentService serves its response through a one-time URL. Only fetch
  // that result with GET. Reposting on redirect could duplicate a message.
  if (response.status === 302 || response.status === 303) {
    const next = new URL(response.headers.get("location") ?? "");
    if (next.origin !== "https://script.googleusercontent.com" ||
        next.username || next.password || next.pathname !== "/macros/echo") {
      throw new Error("Unexpected Gmail redirect");
    }
    response = await fetch(next, { redirect: "error", signal });
  }
  if (!response.ok || (await response.json())?.accepted !== id) {
    throw new Error("Gmail delivery failed");
  }
}
