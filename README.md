# TechQIVIK website

React website with live chat (team first, AI when no one is free), a contact form that emails info@techqivik.com, and a team inbox at /admin.

- **Put it online:** follow `DEPLOY-GUIDE.md`.
- **Work on it locally:** needs Node.js 20.19 or newer.

```
npm install
npm run dev
```

The chat and contact form need PHP, so during `npm run dev` the chat gives automatic sample answers. To test them for real locally, install PHP and run `php -S localhost:8000 -t public` in a second terminal.

## Folders

| Folder | What it holds |
| --- | --- |
| `src/` | The React website and the team inbox (`src/admin/`) |
| `public/api/` | PHP scripts for chat, contact form and team inbox |
| `public/api/knowledge.md` | What the AI assistant knows about TechQIVIK |
| `server/techqivik-config.php` | Settings template. The real one lives on Hostinger only |
| `.github/workflows/` | Builds the site and publishes it to the `deploy` branch |
