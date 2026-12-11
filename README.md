# Vimeo Clone — a Vimeo-inspired video platform

A static, client-only video platform inspired by Vimeo — not a copy of Vimeo's code, branding, or assets. Home feed, Staff Picks, categories, search, watch page with player, likes, comments (local only), and a mock upload that plays a file in your own browser.

Live: https://aidencullo.github.io/vimeo-clone/ (once GitHub Pages is enabled)

## What's in v0.1

- `index.html` — layout: top bar, search, categories, hero Staff Pick, home grid, watch page, upload modal
- `style.css` — clean Vimeo-like styling (white, blue `#00adef` accent, rounded cards)
- `app.js` — 12 sample videos, search + category filters, watch / up next, likes, comments, local-only upload via `URL.createObjectURL`

## How videos are "stored" right now

They aren't — not on a server.

- Sample videos are public MP4s streamed straight from Google's sample bucket (`commondatastorage.googleapis.com/gtv-videos-bucket/sample/`): Big Buck Bunny, Sintel, Tears of Steel, Elephants Dream, etc.
- Thumbnails are placeholder images from picsum.photos.
- Uploads never leave your browser. Picking a file creates a local object URL and the video plays from that. Refresh and it's gone.
- Likes and your comments are saved in `localStorage` only.

That's intentional for v0.1: prove the UI before paying for infrastructure.

## What a real version would need

1. **Upload → object storage:** S3 / Cloudflare R2 / GCS, with signed upload URLs so the browser uploads direct, not through your server.
2. **Transcoding:** ffmpeg / AWS MediaConvert / Cloudflare Stream to make 360p / 720p / 1080p + thumbnails, and HLS/DASH for adaptive streaming.
3. **Metadata DB:** Postgres (titles, channels, views, comments, likes), plus search (Postgres full-text or Meilisearch/Typesense to start).
4. **Delivery:** CDN (CloudFront / Cloudflare) in front of storage, so playback is fast and cheap.
5. **Auth + moderation:** accounts, upload limits, copyright / abuse checks — the expensive, un-fun part that makes it a real platform.

## Run locally

Just open `index.html` in a browser, or:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

No build step, no keys, no backend.
