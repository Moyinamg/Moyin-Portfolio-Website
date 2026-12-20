// Separate standalone Apps Script project. No contact or Gmail access.
function doPost(e) {
  const out = (data) =>
    ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
      ContentService.MimeType.JSON,
    );
  const store = PropertiesService.getScriptProperties();
  const key = store.getProperty("GIFT_SIGNING_KEY");
  const lock = LockService.getScriptLock();
  try {
    if (!key || e.postData.contents.length > 16000) return out({});
    const { payload, signature } = JSON.parse(e.postData.contents);
    const expected = Utilities.base64Encode(
      Utilities.computeHmacSha256Signature(
        payload,
        key,
        Utilities.Charset.UTF_8,
      ),
    );
    if (typeof signature !== "string" || signature.length !== expected.length)
      return out({});
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++)
      mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    if (mismatch) return out({});
    const p = JSON.parse(payload);
    const nonce = p.nonce,
      now = Date.now();
    if (
      !Number.isFinite(p.time) ||
      Math.abs(now - p.time) > 60000 ||
      !lock.tryLock(5000)
    )
      return out({});
    const all = store.getProperties();
    const records = Object.keys(all).filter((k) => k.startsWith("gift:"));
    if (p.op === "send") {
      const id = p.gift.id,
        k = "gift:" + id;
      const hash = Utilities.base64Encode(
        Utilities.computeDigest(
          Utilities.DigestAlgorithm.SHA_256,
          JSON.stringify(p.gift),
          Utilities.Charset.UTF_8,
        ),
      );
      if (all[k])
        return JSON.parse(all[k]).hash === hash
          ? out({ nonce, ok: true, id })
          : out({ nonce, error: "conflict" });
      const recent = records
        .map((r) => JSON.parse(all[r]))
        .filter((r) => now - r.time < 3600000);
      if (
        recent.length >= 45 ||
        recent.filter((r) => r.visitor === p.visitor).length >= 6
      )
        return out({ nonce, error: "limit" });
      const row = JSON.stringify({
        time: now,
        visitor: p.visitor,
        hash,
        item: {
          ...p.gift,
          created: new Date(now).toISOString(),
          opened: false,
          favorite: false,
          archived: false,
        },
      });
      if (Utilities.newBlob(JSON.stringify(all)).getBytes().length > 445000)
        return out({ nonce, error: "limit" });
      store.setProperty(k, row);
      return out({ nonce, ok: store.getProperty(k) === row, id });
    }
    if (p.op !== "list") {
      const k = "gift:" + p.id;
      if (!all[k]) return out({});
      const row = JSON.parse(all[k]);
      if (p.op === "delete" && p.value === true)
        all[k] = JSON.stringify({ time: now });
      else if (["opened", "favorite", "archived"].includes(p.op) && row.item) {
        row.item[p.op] = p.value;
        all[k] = JSON.stringify(row);
      } else return out({});
      store.setProperty(k, all[k]);
    }
    return out({
      nonce,
      ok: true,
      items: records
        .map((k) => JSON.parse(all[k]).item)
        .filter(Boolean)
        .sort((a, b) => b.created.localeCompare(a.created)),
    });
  } catch (err) {
    return out({});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
