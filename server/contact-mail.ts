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
