# Magic Math Friends 🦄🦖

An adaptive, offline-first tablet math PWA built for **Naomi** (pink Unicorn Castle) and **Nina** (green Dino Valley), featuring **30 photo-matched family & dog cartoon poses**!

## Features
- **9 Interactive Math Mini-Games:**
  - `➕ Adding` (Feed-the-Friend chomp counter, number line hops, magic bubbles)
  - `➖ Take Away` (interactive take-away counters + number line)
  - `❓ Mystery #` (tappable missing-number slots)
  - `🔟 Make 10!` (glowing 2×5 Ten-Frame)
  - `🌈 Bridge!` (visual Number Bond builder)
  - `⚖️ Bigger?` (kid-friendly compare arena)
  - `🚂 Patterns` (AB / AAB / ABC Pattern Train)
  - `👯 Pairs?` (visual Even / Odd buddy grid)
  - `📖 Stories` (personalized word problems with Mom, Dad, Tsocha, Billi, Chaser, Lusi, grandparents, aunts, uncle, and cousins)
- **`⭐ Catch!` Falling Stars / Dino Eggs Arcade** — pop falling sums matching the target number!
- **`🏁 Race!` Unicorn / Dino Math Race** — race across glowing tracks to win the 🏆 Trophy!
- **`🃏 Match!` Math Memory Match** — flip-card pairs (`3 + 2` ↔ `5`)!
- **`✍️ Trace!` Rainbow Number Tracing** — trace giant glowing **0–9** numerals with star rewards!
- **`✏️ Draw!` Magic Canvas** — rainbow sparkle brush, colors, and themed emoji stamps!
- **`📣 Cheers!` Family Cheer Soundboard** — tap any of the 15 family members & dogs for cheers!
- **`🏆 Trophies`** — visual achievement shelf with 8 earnable shiny medals!
- **`🐾 Pet Room`** — feed, brush, hug, nap, and dress up **Sparkle** & **Rexy**!
- **`🎨 Sticker World`** — 44+ stickers (all 15 family members & dogs in **2 playful poses each**!), Day/Sunset/Night moods, resize/flip/dance toolbar, and custom sticker upload in Parent Corner!
- **60fps Articulated SVG Animations** — flapping winged unicorns, flapping baby pterodactyls, wingless prancing meadow unicorn, walking baby T-Rex, magic touch sparkles!
- **Parent Corner** (hold lock button) — per-skill mastery overrides, editable names/themes, audio toggles, custom sticker uploader, and JSON backup/restore.

## Local Preview
```bash
python3 -m http.server 8090
```
Open `http://localhost:8090`.

## Deploying to Tablets (GitHub Pages / Vercel / Cloudflare Pages)
This app is **100% static** — zero build step required!
1. Push this folder to a GitHub repository (or drag-and-drop into Netlify / Cloudflare Pages).
2. Enable **GitHub Pages** on `main` (root `/`) or deploy via Vercel/Cloudflare.
3. Open the URL on Naomi's and Nina's tablets and tap **Share → Add to Home Screen** (iPad) or **Install App** (Android) for full-screen offline play!

## Upgrading to Studio-Quality Character Voices
Drop short `.mp3` clips into `assets/audio/` and register their IDs using `registerAudioClips([...])` in `js/audio.js` — the app will play them 100% offline with Web Speech as fallback.
