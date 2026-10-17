import { ReplitConnectors } from "@replit/connectors-sdk";
import type { InsertContactSubmission } from "@shared/schema";

const recipient = "moyin817@gmail.com";
const sender = "MoyinAMG Portfolio <onboarding@resend.dev>";

export async function sendContactEmail(
  submission: InsertContactSubmission,
  connectors: Pick<ReplitConnectors, "proxy"> = new ReplitConnectors(),
): Promise<void> {
  const safeName = submission.name.replace(/[\r\n\t]+/g, " ").trim().slice(0, 100);
  const response = await connectors.proxy("resend", "/emails", {
    method: "POST",
    body: {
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
    },
  });

  if (!response.ok) {
    const providerResponse = await response.text().catch(() => "");
    console.error("Resend rejected contact email", {
      status: response.status,
      response: providerResponse.slice(0, 500),
    });
    throw new Error("Contact email delivery failed");
  }
}
