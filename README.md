# Mohan Babu University – Cloud Computing & Data Science Student Portal

A responsive, glassmorphic student learning portal built with **HTML5, CSS3, and Vanilla JavaScript**, featuring hash-based routing, multi-color gradient accents, floating card animations, dark/light themes, and persistent file storage.

## Project Structure

- `index.html` — Main application shell, navigation bar, modal dialog, and toast container.
- `style.css` — Dark navy + teal + multi-color gradient theme, light mode, glassmorphism, floating hover animations, and responsive layouts.
- `storage.js` — Persistent storage layer using **IndexedDB** (`MBU_CloudPortal_DB`) for large PDFs and images, with optional **Supabase Storage + Postgres** sync.
- `app.js` — Hash-based SPA router and all page views (`HOME`, `CLOUD COMPUTING`, `SUBJECTS`, `HACKATHON`, `PROJECTS`, `SKILLS`, `CAREER`).
- `assets/mbu-logo.svg` & `assets/student-placeholder.svg` — Default vector placeholders (can be replaced via the UI or by swapping the files).
- `supabase-schema.sql` — SQL setup script for optional Supabase cloud persistence.

## Running Locally

Because `IndexedDB` and modern browser APIs work best over HTTP (rather than `file://`), run a local static server from the project folder (e.g., `Desktop/Nithin/CC`):

```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Optional Supabase Cloud Storage Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run `supabase-schema.sql`.
3. In the portal navbar, click the **Database/Storage** icon, enter your **Supabase Project URL**, **Anon Public Key**, and bucket name (`mbu-portal-files`), then click **Save Backend Config**.

## Deploying to GitHub Pages

1. Push the contents of this folder to a GitHub repository (e.g., `mbu-cloud-portal`).
2. Go to **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your portal will be live at `https://<your-username>.github.io/<repo-name>/`.
