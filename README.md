# Shanti News (शान्ति) — Verified, Low-Anxiety Indian Journalism

A low-anxiety, highly authentic daily news magazine for India. Free from sensationalism, rage-bait, tracking wrappers, and algorithmic rabbit holes.

![Shanti News](public/assets/og-preview.png)

## Core Architectural Principles

- **Authenticity Over Speed**: Every story attributes its named verified publisher (The Hindu, Indian Express, Livemint, PTI, Reuters India, etc.) with clean, direct canonical outbound links.
- **Strict Zero-Clickbait Engine**: Deterministic regex filter (`services/ingest/clickbait_config.json`) and declarative rewriting ensure every headline delivers pure factual truth under 90 characters.
- **Safety by Default**: Sensitized topics (accidents, crimes, natural distress) are veiled behind an opt-in blur layer, preventing non-consensual trauma exposure.
- **Calm Visual Rhythm**: Printed editorial aesthetics using warm paper `#F6F5F1`, rich ink `#141A24`, subtle marigold accents `#B5651D`, and Fraunces serif typography.
- **Rigorous Editorial Quotas**: Every daily edition guarantees balance: $\ge 2$ constructive stories, $\le 3$ sensitive stories, and $\ge 4$ distinct editorial desks represented.

---

## Deploy to Render (Free Tier)

This repository is pre-configured with `render.yaml` for Render's **Free Web Service tier**:

### Option 1: Render Blueprint (Recommended)
1. Fork or push this repository to your GitHub account: `https://github.com/vindon/shanti-news`.
2. Open the [Render Dashboard](https://dashboard.render.com).
3. Click **New +** → **Blueprint**.
4. Connect your `vindon/shanti-news` repository.
5. Render will automatically detect `render.yaml` and configure:
   - **Environment**: Node
   - **Plan**: Free
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Health Check**: `/api/health`
6. Click **Apply**. Your app will be live with an automatic `*.onrender.com` URL!

### Option 2: Manual Web Service on Render
1. In Render Dashboard, click **New +** → **Web Service**.
2. Connect `https://github.com/vindon/shanti-news`.
3. Set the following settings:
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Plan**: `Free`
4. Under **Environment Variables**, ensure:
   - `NODE_ENV`: `production`
   - `PORT`: `3000`
5. Click **Create Web Service**.

---

## Pushing to GitHub (`https://github.com/vindon/shanti-news`)

### Method A: Via Google AI Studio (Fastest & 1-Click)
1. In Google AI Studio, open the **Settings** / **Export** menu in the top right.
2. Select **Export to GitHub**.
3. Authorize your GitHub account (`vindon`) and name the repository **`shanti-news`**.
4. AI Studio will automatically create the remote repository and sync all files!

### Method B: Via Git CLI
1. Create a new empty repository named `shanti-news` on [GitHub](https://github.com/new).
2. In your terminal or local clone, run:
   ```bash
   git remote add origin https://github.com/vindon/shanti-news.git
   git branch -M main
   git push -u origin main
   ```

Or run the bundled push helper:
```bash
./scripts/push_to_github.sh
```

---

## Local Development

```bash
# Install dependencies
npm install

# Run dev server with hot reload
npm run dev

# Run pipeline test suite (100% pass)
npm test

# Run production build & verify bundle
npm run build
npm start
```

## Health Check

- `GET /api/health`: Provides uptime, edition readiness, and system status.
- `GET /api/edition/today`: Serves today's assembled 10-story edition with balanced desk distribution.
