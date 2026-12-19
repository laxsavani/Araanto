# Araanto International: 3D website with CMS (Next.js)

Scroll-driven 3D website with 8 sections. All text, numbers, cards, logos, certificates,
FAQ, offices and footer links come from the built-in CMS, so they can be edited at `/admin`
without touching code.

## Run

```bash
npm install
cp .env.example .env.local      # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                     # http://localhost:3000   (admin: /admin)
```

Production:

```bash
npm run build
ADMIN_PASSWORD=... SESSION_SECRET=... npm start
```

In development the admin password is `admin123` if you do not set one.
In production the admin stays locked until `ADMIN_PASSWORD` is set.

Needs Node 18.17 or newer and internet access for Google Fonts.

## The 8 sections

1. Hero  2. Trust and numbers  3. Solutions  4. Why choose us
5. Interactive panel (3D classroom)  6. Clients, partners, group companies
7. Testimonials and certificates  8. FAQ and contact (form + offices), then the footer

Sections 1, 2, 4 and 5 are driven by the 3D board. Sections 3, 6, 7 and 8 are normal
content sections that cut in between the 3D scenes.

## Using the CMS

Open `/admin`, sign in, pick a section on the left, edit, press **Save changes**.
The website updates immediately. You can add, remove and reorder cards, stats, FAQs,
testimonials, certificates, offices and menu links. Images and the brochure PDF are
uploaded from the same screen. Messages sent from the website contact form appear
under **Enquiries**.

Where the data lives (folder `data/`, or `DATA_DIR`):

- `content.json`  all site content (a backup of the previous save is kept as `content.json.bak`)
- `uploads/`      uploaded images and PDFs
- `leads.json`    contact form enquiries

Back this folder up. If `content.json` is missing the site uses `content/default-content.json`.

To add a new editable field: add it to `content/default-content.json`, show it in
`app/page.js`, and add one line for it in `lib/schema.js`. The admin form appears by itself.

## Hosting note

The CMS saves to files, so host it on a server with a writable disk (VPS, PM2, Docker with a
volume). A serverless host with a read-only disk would need `DATA_DIR` on persistent storage.

## Code map

- `app/page.js`  page layout, reads content from `lib/store.js`
- `app/globals.css`  styling and colours (tokens at the top: navy #144272, gold #F8DE7E, red #E41C24, blue #0272C6)
- `components/ThreeScene.js`  3D board, classroom and scroll animation (`var POSE` = board movement)
- `app/admin`, `components/AdminEditor.js`, `lib/schema.js`  the CMS
- `app/api/*`  login, content, upload, enquiries, contact form

## Content to review before going live

- Text for Trust, Solutions, Why and Group of companies was taken from araanto.flexioninfotech.site.
- FAQ answers are drafts (the source page showed the questions only). Please review them.
- Certificate images point to `araanto.flexioninfotech.site/api/media/convert?filename=N.png`.
  If any do not load, upload the image in the CMS. A gold tick placeholder shows meanwhile.
- Social links are `#` until real URLs are entered. Client and partner names are shown as text;
  logos can be added later.
