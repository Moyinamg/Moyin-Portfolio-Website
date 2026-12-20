// Optional editor-only check. Paste into a separate file in the existing
// Apps Script project, save and run once. Do not redeploy or add credentials.
function checkMoyinDelivery() {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty("GMAIL_SCRIPT_SECRET");
  const url = ScriptApp.getService().getUrl();
  if (!/^[a-f0-9]{64}$/i.test(key || "") ||
      !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url || "")) {
    throw new Error("Check Script Properties and the deployed web app.");
  }
  const id = Utilities.getUuid();
  const payload = JSON.stringify({
    id, timestamp: Date.now(),
    subject: "Moyin Universe prelaunch delivery check",
    body: "One-time signed Gmail delivery test. No reply is needed.",
    replyTo: "moyin817+check@gmail.com"
  });
  const signature = Utilities.base64Encode(
    Utilities.computeHmacSha256Signature(payload, key, Utilities.Charset.UTF_8)
  );

  // Release the lock before calling doPost, which uses the same script lock.
  const flag = "MOYIN_PRELAUNCH_CHECK_STARTED";
  const lock = LockService.getScriptLock();
  lock.waitLock(3000);
  try {
    if (props.getProperty(flag)) throw new Error("Already attempted. Check Gmail before retrying.");
    props.setProperty(flag, String(Date.now()));
  } finally {
    lock.releaseLock();
  }

  let status = "No matching receipt. Check Gmail and Executions before retrying.";
  try {
    let response = UrlFetchApp.fetch(url, {
      method: "post", contentType: "application/json",
      payload: JSON.stringify({ payload, signature }),
      followRedirects: false, muteHttpExceptions: true
    });
    if ([302, 303].includes(response.getResponseCode())) {
      const headers = response.getHeaders();
      const next = headers.Location || headers.location;
      if (!/^https:\/\/script\.googleusercontent\.com\/macros\/echo\?/.test(next)) {
        throw new Error();
      }
      response = UrlFetchApp.fetch(next, {
        method: "get", followRedirects: false, muteHttpExceptions: true
      });
    }
    if (response.getResponseCode() === 200) {
      status = JSON.parse(response.getContentText()).accepted === id
        ? "Accepted by MailApp. Check Gmail for the message."
        : "No acceptance. Check the deployment and MailApp quota.";
    }
  } catch {
    // Never log request payloads, private URLs or provider error messages.
  }
  console.log(status);
}
