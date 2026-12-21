import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { earned } from "../shared/paradise.js";
import { Router, json } from "express";
import { z } from "zod";
import { gifts, kinds, shows } from "../shared/gifts.js";

const id = z.string().uuid();
const text = z.string().trim();
const parcel = z
  .object({
    id,
    ownerName: text.max(40).optional(),
    answers: z
      .array(
        z
          .object({ id: z.number().int().nonnegative(), answer: text.max(100) })
          .strict(),
      )
      .max(5),
    kind: z.enum(kinds as [keyof typeof gifts, ...(keyof typeof gifts)[]]),
    finish: text.max(25),
    show: z.enum(shows),
    sender: text.max(60),
    anonymous: z.boolean(),
    message: text.max(600),
    plate: text.regex(/^[A-Z0-9 -]{1,12}$/),
    rims: z.enum(["Silver", "Gold", "Black"]),
    interior: z.enum(["Cognac", "Ivory", "Red"]),
    name: text.max(26),
  })
  .strict()
  .refine(
    (p) =>
      earned(p.kind, p.answers) &&
      (p.kind !== "amg" || p.plate === "MOYIN AMG") &&
      gifts[p.kind][4].some((f) => f === p.finish) &&
      (p.anonymous || !!p.sender),
  );
const action = z.union([
  z.object({ op: z.literal("list") }).strict(),
  z
    .object({
      op: z.enum(["opened", "favorite", "archived", "delete"]),
      id,
      value: z.boolean(),
    })
    .strict(),
]);
const secret = /^[0-9a-f]{64}$/i;
export function giftRouter() {
  const router = Router();
  router.use((_req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
  });
  router.use(json({ limit: "8kb" }));
  router.post(["/send", "/vault"], async (req, res) => {
    const owner = req.path.toLowerCase().replace(/\/$/, "") === "/vault";
    const key = process.env.GIFT_SIGNING_KEY || "",
      url = process.env.GIFT_SCRIPT_URL || "",
      token = process.env.GIFT_OWNER_KEY || "";
    if (owner) {
      const proof = req.get("authorization") || "";
      if (
        !secret.test(token) ||
        token === key ||
        !/^Bearer [a-f0-9]{64}$/i.test(proof) ||
        !timingSafeEqual(Buffer.from(token), Buffer.from(proof.slice(7)))
      )
        return res.sendStatus(401);
    }
    const parsed = owner
      ? action.safeParse(req.body)
      : parcel.safeParse(req.body);
    if (!parsed.success) return res.sendStatus(400);
    if (
      !secret.test(key) ||
      !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)
    )
      return res.sendStatus(503);
    const sign = (s: string) =>
      createHmac("sha256", key).update(s).digest("base64");
    const value = parsed.data;
    function withoutQuiz({ answers, ...gift }: z.infer<typeof parcel>) {
      return gift;
    }
    const op =
      "op" in value
        ? value
        : {
            op: "send",
            gift: {
              ...withoutQuiz(value),
              sender: value.anonymous ? "" : value.sender,
            },
            visitor: sign("visitor:" + req.ip),
          };
    const nonce = randomUUID();
    const payload = JSON.stringify({ ...op, nonce, time: Date.now() });
    try {
      const signal = AbortSignal.timeout(18000);
      let response = await fetch(url, {
        method: "POST",
        redirect: "manual",
        signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload, signature: sign(payload) }),
      });
      if ([302, 303].includes(response.status)) {
        const next = new URL(response.headers.get("location") || "");
        if (
          next.origin !== "https://script.googleusercontent.com" ||
          next.pathname !== "/macros/echo" ||
          next.username ||
          next.password
        )
          throw Error();
        response = await fetch(next, { signal, redirect: "error" });
      }
      if (!response.ok) throw Error();
      const result = await response.json();
      if (result.nonce !== nonce) throw Error();
      if (result.error === "limit") return res.sendStatus(429);
      if (result.error === "conflict") return res.sendStatus(409);
      if (result.ok !== true) throw Error();
      if ("gift" in op) {
        if (result.id !== op.gift.id) throw Error();
        return res.status(201).json({ id: result.id });
      }
      if (!owner || !Array.isArray(result.items)) throw Error();
      return res.json({ items: result.items });
    } catch {
      return res.sendStatus(503);
    }
  });
  router.use(
    (
      _err: unknown,
      _req: import("express").Request,
      res: import("express").Response,
      _next: import("express").NextFunction,
    ) => {
      res.sendStatus(400);
    },
  );
  return router;
}
