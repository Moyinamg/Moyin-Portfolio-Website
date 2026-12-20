# Gmail setup for Moyin Universe

The Vercel production function submits signed messages to Google Apps Script. Preview continues to use Resend. No Gmail password, paid account, custom domain or external dependency is required.

1. Sign into the destination Google account and create a private standalone project at https://script.google.com/home/projects/create. Copy the entire contents of Code.gs from this directory into the script editor. Save it. Keep editor access private.
2. Generate a fresh 64-character hexadecimal secret in a password manager or with `openssl rand -hex 32` on your private device. Store it securely. Do not put it in the source code, GitHub, screenshots or chat.
3. In Apps Script, open Project Settings → Script Properties. Add `GMAIL_SCRIPT_SECRET` with the generated value. The script manages its own RECENT_IDS property.
4. Select Deploy → New deployment → Web app. Execute as yourself. Choose Anyone (anonymous access is required for server-to-server calls). Authorize sending email only for your own reviewed script. Stop if your account policy disallows this setting or Google requests billing. Do not share the project with other editors.
5. Copy the deployed web app URL ending in /exec. In the existing Vercel project, add two sensitive environment variables scoped only to Production. Use `GMAIL_SCRIPT_URL` for the URL and `GMAIL_SCRIPT_SECRET` for the identical secret. Do not add a VITE_ prefix. Leave Preview and RESEND_API_KEY unchanged. Do not redeploy production before launch approval.
6. For an optional prelaunch test on a private machine, use the command below in an installed checkout with both variables supplied securely via the environment. It sends **one real message** directly via the production mail function without deploying the website. Do not run during automated builds.

```sh
VERCEL_ENV=production node --import tsx --input-type=module -e '
import { sendVercelEmail } from "./server/contact-mail.ts";
await sendVercelEmail({name:"Moyin Universe check",email:"moyin817+check@gmail.com",message:"Private delivery check. No reply required."});'
```

Check Gmail Inbox, Sent, All Mail and Spam. Sending from the same account can affect inbox placement. Verify Reply targets the plus address. An accepted request does not guarantee inbox delivery. After authorized launch, verify the actual form as well.

MailApp has per-user quotas shared with other scripts. See https://developers.google.com/apps-script/guides/services/quotas . Delivery fails closed if the secret is missing, the quota is exhausted, the request fails or the receipt is invalid. No automatic resend occurs. If the request times out, check Gmail before retrying. The web app endpoint is public, so invalid requests can still consume script executions. Never publish the URL or secret. Rotate both sides together if exposed.
