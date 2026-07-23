# Our Story, My Forever

A responsive React birthday website filled with little surprises.

## Personalize it

Open `App.jsx` and edit the `CONFIG` object at the top: names, birthday date, city and memories. Replace the image URLs in `memories` and `polaroids` with your own photo URLs. The video surprise is intentionally a personalised placeholder; set `CONFIG.surpriseVideo` to a video URL when yours is ready.

## Run it

```bash
npm install
npm run dev
```

For persistent Make a Wish notes, copy `.env.example` to `.env`, add your MongoDB connection string, and run `npm run server` in another terminal. Without it, wishes are safely kept in this browser's local storage. In Vercel, set `VITE_API_URL` to the deployed Render service URL.
