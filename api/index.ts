import { catalog } from "../server/music.js";
import { registerContact } from "../server/contact.js";
import { sendVercelEmail } from "../server/contact-mail.js";
import express from "express";

const app = express();
app.get("/api/catalog", catalog);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.set("trust proxy", 1);
registerContact(app, sendVercelEmail);

export default app;
