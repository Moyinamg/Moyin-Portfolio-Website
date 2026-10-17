import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSubmissionSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import { sendContactEmail } from "./email";

export async function registerRoutes(
  app: Express,
  emailSender: typeof sendContactEmail = sendContactEmail,
): Promise<Server> {
  app.post("/api/contact", async (req, res) => {
    try {
      const validationResult = insertContactSubmissionSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        const readableError = fromZodError(validationResult.error);
        return res.status(400).json({ 
          error: "Validation failed", 
          message: readableError.message 
        });
      }

      await emailSender(validationResult.data);
      await storage.createContactSubmission(validationResult.data);
      return res.status(201).json({ message: "Message sent" });
    } catch (error) {
      console.error("Error processing contact form submission:", error);
      return res.status(502).json({
        error: "Email delivery failed",
        message: "Your message could not be delivered right now. Please try again or use the Email link.",
      });
    }
  });

  app.get("/api/contact", async (req, res) => {
    try {
      const submissions = await storage.getContactSubmissions();
      return res.json(submissions);
    } catch (error) {
      console.error("Error fetching contact submissions:", error);
      return res.status(500).json({ 
        error: "Internal server error", 
        message: "Failed to fetch contact submissions" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
