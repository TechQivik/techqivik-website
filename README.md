# TechQIVIK website (MERN)

One Node.js app serves the React website, the admin panel and the API, with MongoDB for all content.

- **Website**: home page and `/smart-school` (React + Vite, Motion, three.js)
- **Admin panel**: `/admin`, to edit every section, plans and prices, logos, favicon, SEO, users and settings
- **API**: Express 5 + Mongoose 9: contact form, live chat (team first, AI replies when no one is free), admin
- **Email**: Hostinger SMTP via nodemailer. **AI**: Anthropic Claude

Put it online: see `DEPLOY-GUIDE.md`.

## Folders

```
shared/defaults.js     all editable content with its original text (used by site, admin and server)
src/                   website (React)
src/admin/             admin panel (React)
server/                Express API, MongoDB models, page serving
public/                favicon, share image, robots.txt, sitemap.xml
```

## Run locally

Node.js 22. Copy `.env.example` to `.env`, then run `npm install`, `npm run dev:server` and `npm run dev`.
For production: `npm run build` then `npm start`.
