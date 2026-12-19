import { ReplitConnectors } from "@replit/connectors-sdk";
import type { InsertContactSubmission } from "@shared/schema";

import { contactMail } from "./contact-mail.js";

export async function sendContactEmail(
  submission: InsertContactSubmission,
  connectors: Pick<ReplitConnectors, "proxy"> = new ReplitConnectors(),
): Promise<void> {
  const response = await connectors.proxy("resend", "/emails", {
    method: "POST",
    body: contactMail(submission),
  });

  if (!response.ok) throw new Error("Contact email delivery failed");
}
