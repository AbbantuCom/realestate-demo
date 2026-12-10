# WeGaat wish list

A landing page and sign-up form for developers, vendors and construction companies who want to join WeGaat. Every sign-up is:

- saved to MongoDB;
- emailed to you through Resend;
- listed on a private dashboard at `/admin`.

It also has a **Contact the WeGaat team** page. Messages sent from it are saved, emailed to you, and listed in the dashboard's **Messages** tab.

Built with Next.js 16 and Bootstrap 5. Every page uses Arial.

| Page | What it is |
|---|---|
| `/` | The landing page |
| `/join` | The form. `?type=developer`, `?type=vendor` or `?type=construction` picks the business type, and `&ref=demo` marks visitors who came from the demo. |
| `/contact` | Contact the WeGaat team. `?topic=joining`, `pricing`, `walkthrough`, `partnership`, `support` or `other` picks the topic, and `&ref=demo` marks visitors from the demo. |
| `/admin` | Your dashboard (password protected). `/admin?tab=messages` opens the Messages tab. |

## Run it on your computer

```bash
cd wishlist
npm install
npm run dev
```

Then open http://localhost:3000. The settings are in `.env.local`, which is already filled in for the MongoDB running on this machine. The first time you open http://localhost:3000/admin, sign in with the `ADMIN_PASSWORD` value from that file.

To get email alerts locally, fill in `RESEND_API_KEY` and `NOTIFY_EMAIL` in `.env.local` and restart.

## Settings (environment variables)

| Name | What it is |
|---|---|
| `MONGODB_CONNECTION_STRING` | Your MongoDB connection string, pasted as Atlas gives it. Required. Sign-ups are stored in a `wishlist` collection and contact messages in a `messages` collection, in the database named in the string, or `wegaat` if it names none. |
| `RESEND_API_KEY` | Your Resend API key. |
| `NOTIFY_EMAIL` | **The address that receives "someone wants to join" and "new message" emails.** Separate several addresses with commas. |
| `RESEND_FROM` | The sender. Keep `WeGaat Wish List <onboarding@resend.dev>` until you verify a domain in Resend. |
| `SEND_CONFIRMATION` | `true` also sends each applicant a "you are on the list" email. This needs a verified domain. |
| `ADMIN_PASSWORD` | The setup password for `/admin`. Use it to sign in the first time, then set your own password from the dashboard. |
| `ADMIN_SESSION_SECRET` | A random string that signs the dashboard cookie (`openssl rand -base64 32`). |
| `SITE_URL` | This site's public address. It is used for the "Open dashboard" button in the alert email. |
| `NEXT_PUBLIC_DEMO_URL` | Optional. Where the "View the demo" links point. Leave empty to hide them. |
| `CONTACT_EMAIL`, `CONTACT_PHONE`, `CONTACT_WHATSAPP`, `CONTACT_HOURS` | Optional. The team's own email, phone, WhatsApp number and opening hours, shown on the contact page. Each one that is empty is hidden. |

The full list with examples is in `.env.example`.

**Important about Resend:** until you verify your own domain in Resend, emails from `onboarding@resend.dev` are only delivered to the email address you signed up to Resend with. So either set `NOTIFY_EMAIL` to that address, or verify a domain (Resend > Domains) and change `RESEND_FROM` to an address on it.

## Put it online with Vercel

1. **MongoDB Atlas**
   1. Create a free cluster.
   2. Add a database user.
   3. Under Network Access, allow `0.0.0.0/0`. Vercel's addresses change, so it needs this.
   4. Copy the connection string (Connect > Drivers), put your database user's password in it, and use it as `MONGODB_CONNECTION_STRING`.
2. **Resend**
   1. Create an API key at https://resend.com/api-keys.
   2. Optionally, verify your domain.
3. **Vercel**
   1. Push this project to GitHub and import it in Vercel. Set **Root Directory** to `wishlist`.
   2. Add the environment variables above under Project Settings > Environment Variables.
   3. Deploy.
4. **After the first deploy**
   1. Set `SITE_URL` to the Vercel address and redeploy.
   2. In the demo, set `subscribeUrl` (near the top of `realestate-demo/index.html`, inside `CONFIG`) to `https://YOUR-PROJECT.vercel.app/join`, so the demo's "Request to subscribe" buttons open the live form.

## The dashboard

Open `/admin` on your site.

**Passwords**
- **First sign-in:** use `ADMIN_PASSWORD`, the setup password. The dashboard then asks you to set your own password. You can change it again any time with the **Password** button at the top.
- **Your own password:** stored in MongoDB as a salted hash, never as plain text. Once it is set, the setup password stops working, and changing it signs out every other device.
- **Forgot your password?** Change `ADMIN_PASSWORD` to a new value in Vercel (or `.env.local`), redeploy or restart, and sign in with the new value. Then set a new password.

You can:

- see totals by business type, how many are still to contact, and how many came from the demo;
- search, and filter by type and status;
- email, call or WhatsApp anyone in one click;
- set a status: New, Contacted, Setting up, Live or Not a fit;
- write private notes, export everything to CSV, or delete an entry.

The **Messages** tab lists everything sent with "Contact the WeGaat team": topic, message, and how the person wants a reply. Reply by email, phone or WhatsApp in one click, set a status (New, Replied or Closed), add notes, export to CSV or delete. The tab shows how many messages are new.

## How sign-ups are handled

- **Duplicates:** if the same email signs up twice, the record is updated, not duplicated, and you get an "Updated" alert.
- **Spam:** a hidden spam-trap field, a limit of a few sign-ups per visitor every 10 minutes, and server-side checks on every field.
- **Failed emails:** if an email cannot be sent, the sign-up is still saved, and the dashboard shows "Email alert: Not sent" with the reason.

## Form security

- **Checked on the server:** every form field is checked in the browser as people type, and again on the server, which never trusts the browser. The rules are in `lib/fields.js`.
- **No database injection:** only plain text and values from fixed lists are accepted, so nothing can reach MongoDB as a query operator (for example `{"$ne": null}`). There is no SQL database.
- **No markup or scripts:** HTML tags, `javascript:` links, inline event handlers and template code are refused. Hidden characters (zero-width and text-direction tricks) are removed. Names, phone numbers, emails and websites must match strict formats.
- **Shown as text:** everything is displayed as plain text on the dashboard and in emails, so even stored markup cannot run. A Content Security Policy blocks scripts from anywhere else, and the CSV export defuses spreadsheet formulas.
- **Request checks** (`lib/request.js`): API requests must come from this site, be JSON and be small, or they are refused. Sign-in, sign-up and password changes are rate limited, and a hidden spam-trap field drops bots.

## Health check

`GET /api/health`. Locally that is http://localhost:3000/api/health; online it is `https://YOUR-PROJECT.vercel.app/api/health`.

- **What it checks:** it pings MongoDB and reads from the wish list collection. It answers **200** with `"status": "ok"` only when the database has replied to both.
- **When something is wrong:** if MongoDB is down, unreachable, too slow (5 seconds) or not configured, it answers **503** with `"status": "error"`.
- **What it returns:** timings (connect, ping, read) in milliseconds. It never returns connection details or anyone's data.
- **Uptime monitors:** point UptimeRobot, Better Stack or Vercel's monitoring at this URL. `HEAD` requests are supported too.

Healthy response:

```json
{
  "service": "wegaat-wishlist",
  "checkedAt": "2026-12-10T19:32:54.565Z",
  "uptimeSeconds": 42,
  "status": "ok",
  "database": { "status": "up", "ping": "ok", "read": "ok", "connectMs": 0, "pingMs": 2, "readMs": 2, "responseMs": 4 }
}
```
