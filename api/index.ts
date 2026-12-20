import { giftRouter } from "../server/gifts.js";
import { catalog } from "../server/music.js";
import { registerContact } from "../server/contact.js";
import { sendVercelEmail } from "../server/contact-mail.js";
import express from "express";

const app = express();
app.disable("x-powered-by");
app.use("/api/contact", (_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
app.get("/api/catalog", catalog);
app.use("/api/gifts", giftRouter());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.set("trust proxy", 1);
registerContact(app, sendVercelEmail);

export default app;
