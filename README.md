# Info

Infographics gallery — **Complex Concepts. Visualized.**

A professional, dark-theme infographics gallery built with Next.js, Tailwind CSS, Framer Motion, and Firebase.

## Features

- **Hero section** — Minimalist headline and prominent search bar
- **Grid** — 16:9 cards, responsive columns, hover animations
- **Categories** — Start with “All” only; add categories when uploading (stored in Firebase)
- **Add infographic** — PIN-protected (9902); upload by image URL or file (files go to Firebase Storage)
- **Focus Mode** — Full-screen viewer with pan/zoom, Download HD, Share, and “About concept”
- **Firebase** — Firestore for infographics + categories; Storage bucket for uploaded images

## Firebase setup

1. Create a project in [Firebase Console](https://console.firebase.google.com).
2. Enable **Firestore Database** and **Storage**.
3. In Project settings → General, add a web app and copy the config.
4. Copy `.env.local.example` to `.env.local` and fill in your values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

5. In Firestore, create the collections (they’ll be created on first write):
   - `categories` — documents with id (doc ID) and `label`
   - `infographics` — documents with `title`, `category`, `imageUrl`, `imageWidth`, `imageHeight`, `aboutConcept`, `createdAt`
6. In Storage, set rules so your app can read/write (e.g. test mode or authenticated rules).
7. **Security rules (required):**  
   - **Firestore:** In Console → Firestore → Rules, paste the contents of `firestore.rules` from this repo (or deploy with Firebase CLI).  
   - **Storage:** In Console → Storage → Rules, paste the contents of `storage.rules`.  
   See `FIREBASE-SCHEMA.md` for the full data structure and rule details.

8. If Firestore shows an index error for `infographics` ordered by `createdAt`, create the suggested index from the error link.

Without `.env.local`, the app still runs but loads no data (empty grid and categories).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Push to GitHub & deploy

1. **Clone or create repo** (do not commit `.env.local` — it’s in `.gitignore`).

2. **First push:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Infographics gallery"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

3. **Deploy (e.g. Vercel):**
   - Import the GitHub repo in [Vercel](https://vercel.com).
   - Add **Environment Variables** from your Firebase config (same names as in `.env.local.example`).
   - Deploy. The app will use the env vars you set in the dashboard.

<!-- beyond-marks-credit:start -->
---
### Built by Beyond Marks AI Academy

Developed by **Rakesh Kumar** at [Beyond Marks AI Academy](https://beyondmarks.ai).
<!-- beyond-marks-credit:end -->
