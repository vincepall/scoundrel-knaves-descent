# Scoundrel: Knave's Descent

A dark-fantasy, offline-ready solo dungeon-crawl card game built for mobile (PWA) and desktop browsers, heavily inspired by the classic solitaire card game **Scoundrel** by **Zach Gage & Kurt Bieg**.

## Features
- **Classic Scoundrel Core + Dark-Fantasy Campaign**: Descend across themed biome dungeons (*Whispering Crypt*, *Sunscorched Tomb*, *Sunken Reliquary*, *Ashen Foundry*, *Verdant Ossuary*, *Astral Spire*), defeat each Guardian Boss to reclaim the **Five Seals of the Sovereign Deck**, and unlock the Endgame atop **The Obsidian Throne**.
- **DOS2-Style Animated Intro Cinematic & Story Chronicle**: 5 full-resolution painted scenes explaining the Shattering of the Sovereign Deck, rewatchable anytime from **Menu → Game → Story & Lore**.
- **The Unbound Rift (Endless Mode)**: Infinite biome-rotating waves with selectable difficulty, escalating monster-slay scoring, Rare & Mythic monster hunting, and a persistent Top-10 local leaderboard.
- **Bestiary & Armory Codex (132 Entries)**: Track discoveries and defeat counts across Common, Rare, Mythic, and Boss monsters, weapons, and elixirs.
- **Deep Visual Customization**: 13 Card Decks (including Borderless Canvas and narrow frames), 10 painted Tabletop Backgrounds, and 10 ornate HUD Styles—with unlockable rewards as you clear dungeons and defeat bosses.
- **7 Procedural Dungeon Soundtracks & SFX**: Unique Web Audio scores per biome, zero external audio downloads.
- **Shareable Seeds & Run Cards**: Enter or copy any Dungeon Seed to play the exact same deck shuffle as a friend, and export victory/defeat scorecards.
- **Purist Mode & 1-Step Undo**: Toggle classic 44-card Purist rules or Hardcore no-undo mode in Settings.
- **Mobile-First PWA + PC Tabletop Mode**: Portrait-optimized touch UI (with Slide to Flee and Screen Wake Lock) plus a responsive desktop layout with 4-card horizontal tabletop, click-to-flee button, and keyboard shortcuts (`1–4`, `Shift+1–4` barehanded, `Z` Undo, `F` Flee, `M` Map, `Esc` Menu).

## Attribution & Credits
- **Game Design Inspiration**: This game is a fan-made digital adaptation heavily inspired by **Scoundrel**, the solo playing-card dungeon crawler designed by **Zach Gage & Kurt Bieg**.
- **Built with AI**: The codebase, dark-fantasy illustrations, procedural Web Audio soundtracks, and story lore were created collaboratively using AI tools (Google Antigravity & Nano Banana image generation) under human direction, playtesting, and curation.

## Privacy & Local Storage
- **Zero external network requests or analytics**: All artwork, audio synthesis, and game logic run 100% locally in your browser.
- **Offline-first PWA**: Cached via Service Worker (`sw.js`) for airplane/offline play.
- **Local persistence only**: Your active run ("last played"), 3 manual save slots, Quick Save, Bestiary progress, unlocked cosmetics, and Endless Leaderboard are saved exclusively in your browser's `localStorage`.

## Running Locally
No build step or external dependencies are required:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser. To run the engine unit tests:

```bash
node --test tests/engine.test.mjs
```

## License
Released under the [MIT License](./LICENSE).
