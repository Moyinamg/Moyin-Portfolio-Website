import { youtube } from "../server/youtube.js";
import { catalog } from "../server/music.js";
import express from "express";
import { randomUUID } from "crypto";
import { insertContactSubmissionSchema } from "../shared/schema.js";
import { fromZodError } from "zod-validation-error";

const app = express();
app.get("/api/catalog", catalog);
app.get("/api/youtube", youtube);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  submittedAt: Date;
}

const contactSubmissions: Map<string, ContactSubmission> = new Map();

app.post("/api/contact", async (req, res) => {
  try {
    const validationResult = insertContactSubmissionSchema.safeParse(req.body);
    if (!validationResult.success) {
      const readableError = fromZodError(validationResult.error);
      return res.status(400).json({
        error: "Validation failed",
        message: readableError.message,
      });
    }
    const id = randomUUID();
    const submission: ContactSubmission = {
      ...validationResult.data,
      id,
      submittedAt: new Date(),
    };
    contactSubmissions.set(id, submission);
    return res.status(201).json(submission);
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/api/contact", async (_req, res) => {
  try {
    const submissions = Array.from(contactSubmissions.values()).sort(
      (a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()
    );
    return res.json(submissions);
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default app;
