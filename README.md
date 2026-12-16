# Emergency Plumbing Solutions website and admin

This project contains two things:

1. **The Emergency Plumbing Solutions website**
   - Homepage and the Warwickshire and Northamptonshire county pages, in the Oxfordshire homepage design.
   - 15 town pages (`/warwickshire/rugby`, `/northamptonshire/brackley` and so on), in the Oxfordshire Bicester page design.
   - Recent Work and Privacy pages.
2. **The admin panel at `/admin`**, which opens on a "choose a website" screen:
   - **Emergency Plumbing Solutions:** Pages, Photos, Recent Work, Enquiries, Settings.
   - **Oxfordshire Plumbing Solutions:** Recent Work only.

The Oxfordshire website is not changed. The admin reads and writes that site's jobs file in its own
storage, in exactly the format it already uses. I tested this by loading jobs saved by this admin into
an unchanged copy of the Oxfordshire code. New Oxfordshire jobs appear on that site within about an
hour, because that site caches its pages.

## How the two websites are linked

- The new site links to the Oxfordshire site from:
  - the Areas menu on every page
  - the town link lists at the bottom of every page
  - the homepage area list
  - the footer, which also says both sites are run by the same team
- Both sites use the same phone numbers.
- You can change or turn off these links in Admin → Settings → Oxfordshire website links.
- The Oxfordshire site itself does not link back, because it was left untouched.

---

## Putting it online (before the domain is bought)

1. **Create a new Vercel project.** Push this folder to a new GitHub repository and import it into Vercel.
   Keep it separate from the Oxfordshire project.
2. **Add a database.** Project → Storage → Create → **Neon** (Free plan) → connect it.
   - This adds `DATABASE_URL`.
   - The free plan doesn't pause; it sleeps when idle and wakes on the next visit.
3. **Add photo storage.** Project → Storage → Create → **Blob** → Public → connect it.
4. **Add settings** (Settings → Environment Variables):

   | Name | Value |
   | --- | --- |
   | `ADMIN_PASSWORD` | At least 10 characters, long and unique |
   | `SITE_URL` | `https://emergencyplumbingsolutions.uk` |
   | `OXON_BLOB_READ_WRITE_TOKEN` | The Oxfordshire photo store's read/write token |

   To find the Oxfordshire token:
   - open the Oxfordshire Vercel project → Storage → its Blob store
   - copy `BLOB_READ_WRITE_TOKEN`
   - paste it into this new project only

   Nothing in the Oxfordshire project changes.
5. **Deploy**, then open `https://<project>.vercel.app/admin`.

The first time the site starts, the database fills itself with all 18 pages. Every page is marked
"Needs checking" until the client reads it and presses **Confirm & publish**.

Google won't index the `vercel.app` address: it sends a "noindex" header. You can test everything
before the domain exists.

### Background photos

Every page starts with a free photo of its town or county. I chose each one by hand on Wikimedia Commons,
and every one has a licence that allows use on a business website. The photographer and licence are
shown in small text on the photo, as the licence requires.

At first these photos load from Wikimedia. After deploying, go to Admin → **Photos** and press **Move
background photos to my storage**. That copies them into the site's own storage so they load faster and
can't disappear. The credits stay.

All other photo spaces are plain striped placeholders until the client adds his own photos. The client
can change any background with **Add photo** or **Find a free photo** on that page.

## When the domain is bought

1. Vercel → Settings → Domains → add `emergencyplumbingsolutions.uk`, plus `www` redirecting to it.
2. **Search Console**
   - Add a URL-prefix property and choose **HTML tag**.
   - Paste the tag into Admin → Settings → Search Console, save, then verify.
   - Submit `https://emergencyplumbingsolutions.uk/sitemap.xml`.
3. **Google Analytics 4**
   - Create a property and paste the `G-…` ID into Admin → Settings.
   - Visitors are asked about cookies, and analytics only loads if they accept.
   - In Analytics, mark these events as key events: `phone_call_click`, `whatsapp_click` and `generate_lead` (contact form sent).
4. **Enquiry emails**
   - Create a free Resend account and add the domain (Resend gives you DNS records to add).
   - Set `RESEND_API_KEY` and `EMAIL_FROM` in Vercel, then redeploy.
   - Until then, enquiries are saved and shown under Admin → Enquiries.

## What the admin can do

| Area | What it does |
| --- | --- |
| Pages | Edit every heading, paragraph, list, question and photo on all 18 pages. Typing saves a draft. The live page only changes when **Publish** is pressed. |
| Preview | Desktop: shown beside the form, at phone, tablet or desktop size. Phone: a **Preview** button. Tapping a red photo label jumps to that photo. |
| Photo editor | Crop (with shapes that fit each space), rotate, straighten. The full-size original is kept, so a photo can be re-cropped later without losing quality. Job photos can be cropped and rotated too. |
| Photos screen | Every photo space on the site in one place, with a "Still needed" filter. Tap one to edit it. |
| Checks | A page can't be published without its Google title, Google description, opening paragraph, at least 60 words of local information, 3 local problems and 3 nearby places. Wording that mostly matches another page is also blocked, so towns don't look copied. |
| Web addresses | Lowercase only. Capitals redirect to the lowercase address. If an address is changed, the old one redirects to the new one. |
| Google | Sitemap, canonical tags, business details (structured data) and breadcrumbs update when pages are published. |
| Recent Work | Each job has a county and, optionally, a town. It shows on that town page, the county page, the homepage and `/recent-work`. |
| Enquiries | Every contact form message, with Call, Text and Email buttons. |

New town pages are not created from the admin for now. Adding one means adding it to
`src/lib/seed-content.ts`, or to the database directly.

## Running it on your computer

```bash
npm install
echo "ADMIN_PASSWORD=some-long-password" > .env.local
npm run dev
```

Without `DATABASE_URL`, everything is stored in a `.data` folder in the project:

- a built-in test database
- uploaded photos
- a test copy of the Oxfordshire jobs

Nothing live is touched. Delete `.data` to start again.

## Where things are in the code

| Path | What |
| --- | --- |
| `src/app/(site)/` | Public pages |
| `src/components/site/HomeTemplate.tsx` | Homepage and county design |
| `src/components/site/TownTemplate.tsx` | Town page design |
| `src/app/admin/` | Admin screens and all saving (`actions.ts`) |
| `src/components/admin/PhotoEditor.tsx` | Crop, rotate, straighten |
| `src/lib/free-photos.ts` | Wikimedia Commons search and licence filter |
| `src/lib/oxfordshire.ts` | Oxfordshire jobs (the format must not change) |
| `src/lib/seed-content.ts` | Starting wording for every town |
