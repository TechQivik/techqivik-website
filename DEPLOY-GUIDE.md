# Put the new TechQIVIK website online (Node.js + MongoDB)

The website, the admin panel and the chat now run as **one Node.js app**, the same way as your
education backend (educationapi.techqivik.com). Content, enquiries, chats, logos and the favicon
are saved in **MongoDB Atlas**, so they stay when the app is updated.

```
Your computer ──git push──> GitHub (main) ──auto deploy──> Hostinger Node.js app ──> www.techqivik.com
                                                                  │
                                                         MongoDB Atlas (techqivik_site)
```

Passwords and keys go only into Hostinger's **environment variables**. Never put them in GitHub,
in a file you upload, or in a chat or screenshot.

---

## Step 1. Make a database in MongoDB Atlas

You can use the same Atlas cluster as Smart School. The website gets its own database,
`techqivik_site`, so the two never mix.

1. Open cloud.mongodb.com and choose your project.
2. **Database Access → Add New Database User**. User name: `techqivik_site`.
   Click **Autogenerate Secure Password** and copy it somewhere safe.
   Under privileges, choose **Read and write to any database** (or limit it to `techqivik_site`). Click **Add User**.
3. **Network Access**: your Hostinger IP must be allowed. It already is if your education backend
   works. If not, add Hostinger's IP or `0.0.0.0/0`.
4. **Database → Connect → Drivers**. Copy the connection string. It looks like:
   `mongodb+srv://techqivik_site:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
5. Put your password in place of `<password>`, and add the database name after `.net/`:
   `mongodb+srv://techqivik_site:YOURPASSWORD@cluster0.xxxxx.mongodb.net/techqivik_site?retryWrites=true&w=majority`
   This full line is your **MONGODB_URI**.

Tip: turn on Atlas backups before you rely on the site for real enquiries.

## Step 2. Replace the code in GitHub

The new version removes the old PHP files, so **replace** the folder; do not paste over it.

1. Open `E:\AI\logo\Final\TechQIVIK_Logo_Assets_High_Resolution\TechQIVIK-Website`.
2. Delete **everything in it except the hidden `.git` folder**. (In File Explorer: View → Show → Hidden items,
   so you can see `.git` and leave it alone.)
3. Open `TechQIVIK-Website-v4.zip`, open the `TechQIVIK-Website` folder inside, select everything and copy it
   into your folder.
4. In that folder, click the address bar, type `cmd`, press Enter, and run:

```
git add -A
git commit -m "Node.js + MongoDB website with admin panel and Smart School AI page"
git push
```

On GitHub, **Actions** now shows a "Build check". A green tick means the code builds.
(The old `deploy` branch is no longer used. You can delete it later.)

## Step 3. Create the Node.js app in Hostinger

To stay safe, first run the new site on a test address, check it, and only then move
www.techqivik.com to it. Your current site keeps running until you switch.

1. In hPanel, add a **Node.js web app**, the same way you did for the education backend.
2. Connect GitHub and choose the repository **TechQivik/techqivik-website**, branch **main**.
3. Use a test subdomain first, for example **new.techqivik.com**.
4. Build settings:

| Setting | Value |
| --- | --- |
| Node.js version | **22.x** (20.19 or newer works) |
| Install command | `npm install` |
| Build command | `npm run build` |
| Start command / entry file | `npm start` (entry file: `server/index.js`) |

5. **Environment variables**. Add each name and value:

| Name | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | the full line from Step 1 |
| `JWT_SECRET` | a long random text, at least 32 characters (you can use a password generator) |
| `SITE_URL` | `https://www.techqivik.com` |
| `ADMIN_EMAIL` | the email you will sign in with, e.g. `info@techqivik.com` |
| `ADMIN_PASSWORD` | a strong password, at least 10 characters |
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `ssl` |
| `SMTP_USER` | `info@techqivik.com` |
| `SMTP_PASS` | the password of the info@techqivik.com mailbox |
| `ANTHROPIC_API_KEY` | optional: your Claude API key for AI chat replies |

Do **not** set `CANONICAL_HOST` yet (it would send the test address to www).

6. Deploy. When it finishes, open **https://new.techqivik.com** and check the home page and
   **/smart-school**.

## Step 4. Sign in to the admin panel

1. Open **https://new.techqivik.com/admin**.
2. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The app created this owner account on its first start.
3. Click your name (top right) → **Change password**, and choose a new one.
4. Back in Hostinger, **delete the `ADMIN_PASSWORD` variable**. It is only needed once.
5. In the admin panel, go to **Chat, AI and email → Send a test email**. Check your inbox and Spam.

## Step 5. Move www.techqivik.com to the new app

When the test address works:

1. In hPanel, point **techqivik.com** to the Node.js app (the same way the education subdomain points to
   its app). Hostinger may ask you to remove the old website from the domain first. That is fine.
   It does **not** delete your email accounts. Do not delete the domain itself.
2. Add the environment variable `CANONICAL_HOST` = `www.techqivik.com` and redeploy. Visitors to
   techqivik.com are then sent to www.techqivik.com.
3. Open https://www.techqivik.com and https://www.techqivik.com/admin.

Old chats from the PHP version are not moved across. Each of them was emailed to you when it arrived.

---

## Using the admin panel

| Menu | What you do there |
| --- | --- |
| Dashboard | New enquiries, chats waiting, setup checklist |
| Live chats | Answer website chats. While this page is open, the AI waits for you first |
| Enquiries | Contact and demo form messages: mark replied, add notes, reply by email |
| Home page | Every section of the home page: headline, services, products, founders and more |
| Smart School AI | Page intro, roles, AI features, modules, **plans and prices**, demo form |
| Company details | Email, phone, **WhatsApp number**, Instagram, location, footer text |
| Logo and favicon | Upload the favicon, header logo, footer logo and share image |
| Search and sharing | Google titles and descriptions, with a preview |
| Image library | All uploaded images (PNG, JPG, WebP, GIF, ICO up to 4 MB) |
| Chat, AI and email | Alert address, AI on/off, extra facts for the AI, test buttons |
| Admin users | Add people as **Owner**, **Editor** (content and messages) or **Support** (messages only) |
| Activity | Every change, sign-in, email and AI error |

Every change goes live as soon as you click **Save changes**. You do not need GitHub for content changes.
Use **Restore original** on any section to go back to the launch text.

## Updating the code later

Change files, then `git add -A`, `git commit -m "what changed"`, `git push`. Hostinger redeploys by itself.

## Working on your computer (optional)

Needs Node.js 22. Copy `.env.example` to `.env` and fill it in (never commit `.env`). Then, in two terminals:

```
npm install
npm run dev:server     # API and admin on http://localhost:3000
npm run dev            # website with live reload on http://localhost:5173
```

## If something goes wrong

| What you see | What to do |
| --- | --- |
| The app does not start | Check `MONGODB_URI` (password, database name) and Atlas Network Access |
| "No admin account exists yet" | Add `ADMIN_EMAIL` and `ADMIN_PASSWORD`, then restart the app |
| Emails not arriving | Admin → Chat, AI and email → Send a test email, then read the email log. Check Spam |
| Chat gives a holding reply | Add `ANTHROPIC_API_KEY`, or answer from Live chats |
| A new favicon does not show | Browsers keep favicons for a while: open the site in a private window |
