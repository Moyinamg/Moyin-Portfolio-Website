import type { Express } from "express";
import {
  insertContactSubmissionSchema,
  type InsertContactSubmission,
} from "../shared/schema.js";
import { fromZodError } from "zod-validation-error";

const CONTACT_SUBMISSION_LIMIT = 5;
const CONTACT_SUBMISSION_WINDOW_MS = 15 * 60 * 1000;

export function registerContact(
  app: Express,
  emailSender: (message: InsertContactSubmission) => Promise<void>,
) {
  // Explicitly reject reads before the SPA fallback, including HEAD.
  app.get("/api/contact", (_req, res) => {
    res.set("Allow", "POST").sendStatus(405);
  });
  const contactAttemptsByIp = new Map<string, number[]>();
  let attemptsSinceCleanup = 0;

  app.post("/api/contact", async (req, res) => {
    try {
      if (typeof req.body?.website === "string" && req.body.website.trim()) {
        return res.status(201).json({ message: "Message sent" });
      }

      const validationResult = insertContactSubmissionSchema.safeParse(
        req.body,
      );

      if (!validationResult.success) {
        const readableError = fromZodError(validationResult.error);
        return res.status(400).json({
          error: "Validation failed",
          message: readableError.message,
        });
      }

      const now = Date.now();
      const clientIp = req.ip || req.socket.remoteAddress || "unknown";
      const recentAttempts = (contactAttemptsByIp.get(clientIp) ?? []).filter(
        (timestamp) => timestamp > now - CONTACT_SUBMISSION_WINDOW_MS,
      );

      if (recentAttempts.length >= CONTACT_SUBMISSION_LIMIT) {
        contactAttemptsByIp.set(clientIp, recentAttempts);
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil(
            (recentAttempts[0] + CONTACT_SUBMISSION_WINDOW_MS - now) / 1000,
          ),
        );
        res.setHeader("Retry-After", String(retryAfterSeconds));
        return res.status(429).json({
          error: "Too many contact submissions",
          message:
            "Too many messages have been sent from your network. Please wait a few minutes before trying again.",
        });
      }

      recentAttempts.push(now);
      contactAttemptsByIp.set(clientIp, recentAttempts);

      attemptsSinceCleanup += 1;
      if (attemptsSinceCleanup >= 100) {
        const cutoff = now - CONTACT_SUBMISSION_WINDOW_MS;
        contactAttemptsByIp.forEach((timestamps, ip) => {
          const activeTimestamps = timestamps.filter(
            (timestamp) => timestamp > cutoff,
          );
          if (activeTimestamps.length) {
            contactAttemptsByIp.set(ip, activeTimestamps);
          } else {
            contactAttemptsByIp.delete(ip);
          }
        });
        attemptsSinceCleanup = 0;
      }

      await emailSender(validationResult.data);

      return res.status(201).json({ message: "Message sent" });
    } catch {
      return res.status(502).json({
        error: "Email delivery failed",
        message:
          "Your message could not be delivered right now. Please try again or use the Email link.",
      });
    }
  });
}
