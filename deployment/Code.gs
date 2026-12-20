// Install in a standalone Google Apps Script project owned by Moyin.
// Only the contact server and Script Properties should have the shared key.
function doPost(e) {
  let accepted = null;
  try {
    const raw = e.postData.contents;
    if (raw.length > 250000) throw new Error();
    const { payload, signature } = JSON.parse(raw);
    const props = PropertiesService.getScriptProperties();
    const key = props.getProperty("GMAIL_SCRIPT_SECRET");
    if (!/^[a-f0-9]{64}$/i.test(key) || typeof payload !== "string" ||
        typeof signature !== "string") throw new Error();
    const expected = Utilities.base64Encode(
      Utilities.computeHmacSha256Signature(payload, key, Utilities.Charset.UTF_8)
    );
    if (signature.length !== expected.length) throw new Error();
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) {
      mismatch |= signature.charCodeAt(i) ^ expected.charCodeAt(i);
    }
    if (mismatch) throw new Error();

    const { id, timestamp, subject, body, replyTo } = JSON.parse(payload);
    if (!Number.isSafeInteger(timestamp) || Math.abs(Date.now() - timestamp) > 120000 ||
        !/^[a-f0-9-]{36}$/.test(id) || typeof body !== "string" ||
        typeof subject !== "string" || subject.length > 150 || /[\r\n]/.test(subject) ||
        typeof replyTo !== "string" || !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(replyTo)) {
      throw new Error();
    }

    // Reserve the request before sending. Store only short-lived IDs and times.
    const lock = LockService.getScriptLock();
    lock.waitLock(3000);
    try {
      const recent = JSON.parse(props.getProperty("RECENT_IDS") || "[]")
        .filter(item => item.expires >= Date.now());
      if (recent.some(item => item.id === id) || recent.length >= 100 ||
          MailApp.getRemainingDailyQuota() < 1) throw new Error();
      recent.push({ id, expires: timestamp + 120000 });
      props.setProperty("RECENT_IDS", JSON.stringify(recent));
    } finally {
      lock.releaseLock();
    }

    MailApp.sendEmail({
      to: "moyin817@gmail.com", name: "Moyin AMG Portfolio",
      replyTo, subject, body,
    });
    accepted = id;
  } catch {
    // Do not return or log visitor data, secrets, or provider errors.
  }
  return ContentService.createTextOutput(JSON.stringify({ accepted }))
    .setMimeType(ContentService.MimeType.JSON);
}
