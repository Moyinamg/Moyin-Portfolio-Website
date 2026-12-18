import type { RequestHandler } from "express";
import { appleUrl, type Mode } from "../shared/music.js";

const cache = new Map<string, { until: number; body: unknown }>();
let calls: number[] = [];
export const catalog: RequestHandler = async (req, res) => {
  let url: string;
  try {
    const { mode, term, country, clean } = req.query;
    url = appleUrl({
      mode: String(mode) as Mode,
      term: String(term ?? ""),
      country: String(country),
      clean: clean === "true",
    });
  } catch {
    res.sendStatus(400);
    return;
  }
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && hit.until > now) {
    res.json(hit.body);
    return;
  }
  calls = calls.filter((time) => time > now - 60000);
  if (calls.length >= 18) {
    res.sendStatus(429);
    return;
  }
  calls.push(now);
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5500),
      redirect: "error",
    });
    if (!response.ok) throw Error();
    const body = await response.json();
    if (!Array.isArray(body.results)) throw Error();
    if (cache.size >= 24) cache.delete(cache.keys().next().value!);
    cache.set(url, { until: now + 300000, body });
    res.json(body);
  } catch {
    res.sendStatus(503);
  }
};
