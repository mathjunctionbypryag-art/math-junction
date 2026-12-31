# Maths Junction Prayag — Cloudflare version

Learn • Practice • Master. Student website + admin panel for Prashant Sir.
Everything runs on Cloudflare:

| Part | Cloudflare product |
|---|---|
| The website and admin panel | **Workers** (Next.js through the OpenNext adapter) |
| Database (notes list, videos, tests, announcements, enquiries, settings) | **D1** |
| PDF files and the teacher photo | **R2** |
| Admin email and password | **Secrets** on the Worker |

There is no SQL to run. The database tables are created automatically the first time the site opens.

---

## Setup, step by step

You need: a Cloudflare account, a GitHub account, and this project folder.

### Step 1. Sign in to Cloudflare
Go to dash.cloudflare.com and sign in (or create a free account).

### Step 2. Create the database (D1)
1. In the left menu open **Storage & Databases → D1 SQL Database**.
2. Press **Create Database**. Name it exactly `mjp-db`. Press **Create**.
3. On the database page, copy the **Database ID** (a long code like `a1b2c3d4-...`).
4. Open the file `wrangler.jsonc` in this project. Replace `PASTE-YOUR-D1-DATABASE-ID-HERE` with the ID you copied. Save.

### Step 3. Create the file storage (R2)
1. In the left menu open **Storage & Databases → R2 Object Storage**.
2. The first time, Cloudflare asks you to turn R2 on and add a payment card. R2 has a free monthly allowance; check the current allowance on Cloudflare's pricing page.
3. Press **Create bucket**. Name it exactly `mjp-files`. Leave the other options as they are. Press **Create bucket**.
4. Do **not** turn on public access for the bucket. The website itself hands out the files.

### Step 4. Put the code on GitHub
1. On github.com create a **new repository** (private is fine).
2. On the repository page press **Add file → Upload files**.
3. On your computer open this project folder, press **Ctrl + A** to select all 4 folders and 9 files, and drag them into the browser. Wait until the list stops growing.
4. Press **Commit changes**. The repository should now show `app`, `components`, `lib`, `public` and the 9 files (including the edited `wrangler.jsonc`).

All file and folder names in this project use only plain letters, so browser upload works.
If an upload still fails, refresh the page and upload one folder at a time.

### Step 5. Create the website (Worker) from GitHub
1. In Cloudflare open **Workers & Pages** (under **Compute**) and press **Create**.
2. Choose **Import a repository**, connect your GitHub account and pick the repository.
3. **Project name:** type exactly `maths-junction-prayag` (it must match the `name` in `wrangler.jsonc`).
4. **Build command:** `npx opennextjs-cloudflare build`
5. **Deploy command:** `npx opennextjs-cloudflare deploy`
6. Press **Save and Deploy** (or **Create and deploy**). Wait a few minutes for the build to finish.
7. You get a link like `maths-junction-prayag.YOUR-NAME.workers.dev`. Open it: the student site is live.

### Step 6. Set the admin email and password
1. Open your Worker → **Settings → Variables and Secrets** → **Add**.
2. Add two entries. For both, choose the type **Secret**:
   - Name `ADMIN_EMAIL`, value: the teacher's email
   - Name `ADMIN_PASSWORD`, value: a strong password (at least 8 characters; 12 or more is better)
3. Press **Deploy** to save.

### Step 7. Add content
1. Open `your-link/admin` and sign in with that email and password.
2. On an empty Dashboard, press **Add 3 sample tests** if you want something to show on day one.
3. **Settings:** paste the YouTube, WhatsApp and Telegram links, write the introduction, upload the photo.
4. Add notes (PDF), videos (YouTube links), tests and announcements. They appear on the student site straight away.

### Step 8. Your own domain (optional)
Worker → **Settings → Domains & Routes → Add → Custom domain**. The domain must be on your Cloudflare account.

### Step 9. Install on a phone
Open the site in Chrome on Android → menu (⋮) → **Add to Home screen / Install app**.

---

## Updating the site later
Change a file on GitHub (or upload a new version). Cloudflare rebuilds and publishes by itself. Your database, PDFs and secrets are not touched.

## Everyday use (for the teacher)

| I want to… | Do this in `/admin` |
|---|---|
| Add a PDF | Notes → fill the form → Upload and publish |
| Add a class video | Videos → paste the YouTube link → Add and publish |
| Make a test | Tests → Create test → press **Questions** → add questions → go back → **Publish** |
| Take something off the site for now | Press **Hide** (press **Publish** to bring it back) |
| Fix a mistake | Press **Edit**, change it, **Save changes** |
| Post a notice | Announcements → Post |
| Read student messages | Enquiries |
| Change the password | Cloudflare → Worker → Settings → Variables and Secrets → edit `ADMIN_PASSWORD`. Everyone is signed out. |

## If something goes wrong

| What you see | What to do |
|---|---|
| Build fails with a message about the Worker name | The project name in step 5 must be exactly `maths-junction-prayag` |
| Build fails with a message about D1 or `database_id` | Check step 2.4: the ID in `wrangler.jsonc` must be your real Database ID |
| Build fails with a message about R2 or bucket | Check step 3: the bucket must exist and be named `mjp-files` |
| `/admin` says "Setup needed" | Do step 6. The password must have at least 8 characters |
| "Too many tries" on login | Wait 15 minutes |
| Pages are empty | Nothing is published yet. Add content in `/admin` |

To see error details: Worker → **Logs**.

## How it is protected

- The browser never talks to the database. Student pages only ever ask for **published** items.
- Only a signed-in admin can add, edit, delete or upload. Sign-in is checked on the server for every change, and the login cookie cannot be read by scripts.
- Login allows 8 tries per 15 minutes from one address. The enquiry form allows 5 messages per hour from one address.
- Uploads are checked on the server: real PDF only, 10 MB each; photo JPG/PNG/WebP up to 2 MB.
- A hidden note's PDF cannot be opened by the public, even with the direct link. Deleting a note deletes its PDF.
- Student progress is saved only on the student's own phone.

## Good to know

- **One admin.** There is a single admin login (the two secrets). There are no student accounts.
- **Chapters** and quick-revision points are in `lib/chapters.js`. Add a line there to add a chapter.
- **Database tables** are defined in `lib/schema.js`. You can look at the data in Cloudflare → D1 → `mjp-db`.
- **Backups.** D1 has "Time Travel" to restore the database to an earlier point; see D1 in the dashboard.
- **Cost.** This project is small (about 1 MB compressed). Check Cloudflare's current free-plan limits for Workers, D1 and R2; if the site outgrows them, the paid Workers plan raises them.
- **Placeholders.** The About page shows clearly marked placeholders until the introduction, teaching approach and photo are added in Settings. No results, student numbers, reviews or qualifications are invented.

## Run on your own computer (optional)

```
npm install
copy .dev.vars.example to .dev.vars and change the values
npm run preview
```
This uses a local copy of the database and file storage, not the live ones.
