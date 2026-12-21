# Put the TechQIVIK website online

You will do this once. After that, every change you push to GitHub goes live by itself in about two minutes.

How it fits together:

```
Your computer ──push──> GitHub "main" ──builds──> GitHub "deploy" ──auto──> Hostinger public_html ──> www.techqivik.com
```

## Step 1. Create the info@techqivik.com mailbox

1. In Hostinger, open **Emails** and choose techqivik.com.
2. Create the mailbox `info@techqivik.com` if it does not exist yet. Write down its password.

## Step 2. Put the code on GitHub

1. Sign in at github.com and create a new repository named `techqivik-website`. **Private** is recommended.
2. Unzip `TechQIVIK-Website.zip`. In a terminal, open the `TechQIVIK-Website` folder and run:

```
git init
git add .
git commit -m "TechQIVIK website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/techqivik-website.git
git push -u origin main
```

   (Or use GitHub Desktop: File > Add local repository, then Publish repository.)
3. On GitHub, open the **Actions** tab. Wait for "Build website" to show a green tick. This creates a branch called `deploy` with the finished site.

## Step 3. Set up the website in Hostinger

1. In **Websites**, click **Setup** on your Premium plan and connect the domain `techqivik.com`.
   Choose an empty or custom PHP/HTML website. Do not choose WordPress or AI Builder.
2. Open the website's dashboard > **Files** > **File Manager** > `public_html`, and delete the default files there (such as `default.php`). The folder must be empty for the first deployment.
3. Open **Advanced** > **Git**, click **Continue with GitHub** and allow access to the `techqivik-website` repository.
4. Choose branch **deploy** (not main) and leave the folder as `public_html`. Click **Deploy**.
5. Make sure auto-deployment is on.
6. Open **Security** > **SSL**: make sure the free SSL certificate is active, and turn on **Force HTTPS**.

## Step 4. Add your settings file (secrets stay off GitHub)

1. In File Manager, go **one folder above** `public_html` (the folder that contains `public_html`).
2. Create a new file named `techqivik-config.php` there. Paste the contents of `server/techqivik-config.php` from the zip.
3. Fill in:
   - `admin_password`: a long password for the team inbox.
   - `smtp_pass`: the password of the info@techqivik.com mailbox.
   - `anthropic_api_key`: your AI key (Step 5). You can leave it empty for now.
4. Save.

The website creates a `techqivik-data` folder next to this file for chats. Do not delete it.

## Step 5. Turn on AI replies (optional, paid per use)

1. Go to console.anthropic.com, create an account, add billing, and set a monthly spending limit.
2. Create an API key and paste it as `anthropic_api_key` in the settings file.

Without a key, the chat still works: the team answers, and visitors get a polite holding reply when no one is online.

## Step 6. Check everything

1. Open https://www.techqivik.com/admin and sign in with your `admin_password`.
2. Click **Setup check**. All three lines should say **Ready**.
3. Click **Send test email** and check info@techqivik.com (look in Spam too).
4. Click **Test AI reply**.
5. On the website, send a message with the contact form, then open the chat and write a message.

## Using the team inbox

- Keep www.techqivik.com/admin open in a browser tab while you are working. It plays a sound when a visitor writes.
- While the inbox is open, the AI waits 45 seconds for you before answering. Once you open a chat, it waits 3 minutes. Once you reply, it stays quiet in that chat for 20 minutes.
- Untick **Online** to set yourself away: the AI then answers at once.
- Untick **AI may reply** to stop the AI in one conversation.
- If the visitor has left and gave an email address, your reply is also emailed to them.
- You get an email at info@techqivik.com for every new chat, with a link to it.

## Updating the website later

Change the files, then:

```
git add .
git commit -m "Describe the change"
git push
```

GitHub builds it and Hostinger publishes it automatically.

Common edits:

| To change | File |
| --- | --- |
| Website text, services, team | `src/data/content.js` |
| Email shown on the page, WhatsApp number | `src/data/site.js` |
| What the AI knows about TechQIVIK | `public/api/knowledge.md` |
| Colours | `src/data/themes.js` |
| Waiting times, passwords, keys | `techqivik-config.php` on Hostinger |

## If something does not work

| Problem | Fix |
| --- | --- |
| Hostinger Git deploy fails the first time | `public_html` was not empty. Delete everything inside it and deploy again. |
| The site shows an old version | In Hostinger Git, click **Redeploy**. Check the GitHub Actions tab for a red cross. |
| Contact form says "not sent" | Open /admin > Setup check. Check `smtp_pass`, and read the email log there. |
| No AI replies | Setup check > Test AI reply, and read the AI errors shown. |
| "The server cannot save chats" | The folder above `public_html` must be writable. Ask Hostinger support, or set `'data_dir'` in the settings file. |
| www.techqivik.com does not open | In Hostinger **Domains**, check that techqivik.com points to Hostinger. DNS changes can take up to 24 hours. |
