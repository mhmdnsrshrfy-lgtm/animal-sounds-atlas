# أصوات الحيوانات | Animal Sounds — Bilingual Educational Audio Atlas

A bilingual (Arabic RTL primary + English) interactive wildlife vocalization explorer with a luxury obsidian-and-gold editorial design, synthesized Web Audio API sound effects, animated waveform visualizers, and a full Admin CMS (`لوحة التحكم`).

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Connecting Real MP3 / WAV Audio Files

1. **Via Admin Dashboard (`لوحة التحكم`)**:
   - Open **Admin CMS** from the top navigation bar.
   - Click **Edit** on any animal card (or **Add Animal Card**).
   - Either paste a direct MP3/WAV/OGG URL in the **Audio URL** field or upload a local audio file directly, then test it using **Preview Sound** before saving.
2. **Via Static Assets (`public/audio/`)**:
   - Place `.mp3` files under `public/audio/` (for example, `public/audio/lion-roar.mp3`).
   - Reference `/audio/lion-roar.mp3` in `audioUrl` inside `src/data/seedData.ts` or via the Admin Dashboard.
   - If `audioUrl` is empty or unavailable, `src/audio/soundEngine.ts` automatically falls back to the built-in Web Audio API synthesizer.

## Connecting a Production Database

All persistence is isolated behind `AtlasRepository` in `src/services/storageRepository.ts`. Currently it uses `localStorage` (`LocalStorageAtlasRepository`). To connect PostgreSQL, Supabase, Firebase, or a REST API:

1. Implement the `AtlasRepository` interface using `fetch('/api/animals')` and `fetch('/api/categories')`.
2. Export the new repository instance as `atlasRepository`.
3. Optionally use the built-in **Export JSON** tool in the Admin **Backup & Security** tab to migrate existing cards into your database seed.
