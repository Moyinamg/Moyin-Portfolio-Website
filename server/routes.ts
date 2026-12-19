import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerContact } from "./contact.js";
import { sendContactEmail } from "./email";

export async function registerRoutes(
  app: Express,
  emailSender: typeof sendContactEmail = sendContactEmail,
): Promise<Server> {
  registerContact(app, async (data) => {
    await emailSender(data);
    await storage.createContactSubmission(data);
  });
  return createServer(app);
}
