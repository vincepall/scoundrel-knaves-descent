// Offline-First Service Worker for Scroundrel (GitHub Pages subpath-safe)
const CACHE_NAME = 'scroundrel-v238';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/art/logo-crest.webp',
  './styles/themes.css',
  './styles/main.css',
  './styles/cinematics.css',
  './src/main.js',
  './src/data/catalog.js',
  './src/data/codexLore.js',
  './src/data/storyLore.js',
  './src/data/bossDialogues.js',
  './src/data/boons.js',
  './src/data/skills.js',
  './src/data/weaponStyles.js',
  './src/data/endgame.js',
  './src/game/engine.js',
  './src/game/storage.js',
  './src/game/audio.js',
  './src/ui/icons.js',
  './src/ui/domUtils.js',
  './src/ui/shareCard.js',
  './src/ui/cinematic.js',
  './src/ui/fxCanvas.js',
  './src/ui/cardArt.js',
  './src/ui/mapView.js',
  './src/ui/hudView.js',
  './src/ui/codexModal.js',
  './src/ui/skillsModal.js',
  './src/ui/endgameModals.js',
  './src/ui/modals.js',
];

const ART_ASSETS = [
  './assets/art/bg-astral-void.webp',
  './assets/art/bg-bloodmoon-cathedral.webp',
  './assets/art/bg-emerald-overgrowth.webp',
  './assets/art/bg-frozen-cavern.webp',
  './assets/art/bg-molten-forge.webp',
  './assets/art/bg-moonlit-courtyard.webp',
  './assets/art/bg-starry-night.webp',
  './assets/art/bg-sunken-abyss.webp',
  './assets/art/bg-sunscorched-sands.webp',
  './assets/art/bg-torchlit-vault.webp',
  './assets/art/bg-velvet-tavern.webp',
  './assets/art/biome-astral-m0.webp',
  './assets/art/biome-astral-m1.webp',
  './assets/art/biome-astral-m2.webp',
  './assets/art/biome-astral-m3.webp',
  './assets/art/biome-astral-w0.webp',
  './assets/art/biome-astral-w1.webp',
  './assets/art/biome-desert-m0.webp',
  './assets/art/biome-desert-m1.webp',
  './assets/art/biome-desert-m2.webp',
  './assets/art/biome-desert-m3.webp',
  './assets/art/biome-desert-w0.webp',
  './assets/art/biome-desert-w1.webp',
  './assets/art/biome-foundry-m0.webp',
  './assets/art/biome-foundry-m1.webp',
  './assets/art/biome-foundry-m2.webp',
  './assets/art/biome-foundry-m3.webp',
  './assets/art/biome-foundry-w0.webp',
  './assets/art/biome-swamp-m0.webp',
  './assets/art/biome-swamp-m1.webp',
  './assets/art/biome-swamp-m2.webp',
  './assets/art/biome-swamp-m3.webp',
  './assets/art/biome-swamp-w0.webp',
  './assets/art/biome-swamp-w1.webp',
  './assets/art/biome-verdant-m0.webp',
  './assets/art/biome-verdant-m1.webp',
  './assets/art/biome-verdant-m2.webp',
  './assets/art/biome-verdant-m3.webp',
  './assets/art/biome-verdant-w0.webp',
  './assets/art/boss-arch-cantor-ash.webp',
  './assets/art/boss-astral.webp',
  './assets/art/boss-briar.webp',
  './assets/art/boss-dealer.webp',
  './assets/art/boss-desert.webp',
  './assets/art/boss-glass-sovereign.webp',
  './assets/art/boss-grand-croupier.webp',
  './assets/art/boss-ignis.webp',
  './assets/art/boss-lady-briar-rose.webp',
  './assets/art/boss-lord-bullion.webp',
  './assets/art/boss-malakor.webp',
  './assets/art/boss-masked-diviner.webp',
  './assets/art/boss-oathbreaker.webp',
  './assets/art/boss-primal-warden.webp',
  './assets/art/boss-scoundrel.webp',
  './assets/art/boss-seraph.webp',
  './assets/art/boss-soulsmith.webp',
  './assets/art/boss-warden.webp',
  './assets/art/btn-gold.webp',
  './assets/art/btn-iron.webp',
  './assets/art/ch2-m0.webp',
  './assets/art/ch2-m1.webp',
  './assets/art/ch2-m2.webp',
  './assets/art/ch2-m3.webp',
  './assets/art/ch2-m4.webp',
  './assets/art/ch2-m5.webp',
  './assets/art/ch2-p0.webp',
  './assets/art/ch2-p1.webp',
  './assets/art/ch2-p2.webp',
  './assets/art/ch2-w0.webp',
  './assets/art/ch2-w1.webp',
  './assets/art/ch2-w2.webp',
  './assets/art/ch2-w3.webp',
  './assets/art/ch3-epilogue.webp',
  './assets/art/deck-bloodmoon-gothic.webp',
  './assets/art/deck-celestial-astrolabe.webp',
  './assets/art/deck-druid-wilds.webp',
  './assets/art/deck-emerald-deco.webp',
  './assets/art/deck-frostbound-rune.webp',
  './assets/art/deck-gilded-arcana.webp',
  './assets/art/deck-infernal-abyss.webp',
  './assets/art/deck-ivory-tarot.webp',
  './assets/art/deck-obsidian-crown.webp',
  './assets/art/deck-sunken-coral.webp',
  './assets/art/deck-sunscorched-relic.webp',
  './assets/art/deck-wrought-iron.webp',
  './assets/art/defeat-banner.webp',
  './assets/art/hud-bloodmoon-gothic.webp',
  './assets/art/hud-celestial-astrolabe.webp',
  './assets/art/hud-druid-wilds.webp',
  './assets/art/hud-emerald-deco.webp',
  './assets/art/hud-frostbound-rune.webp',
  './assets/art/hud-gilded-arcana.webp',
  './assets/art/hud-infernal-abyss.webp',
  './assets/art/hud-ivory-tarot.webp',
  './assets/art/hud-obsidian-crown.webp',
  './assets/art/hud-transparent.webp',
  './assets/art/hud-wrought-iron.webp',
  './assets/art/logo-crest.webp',
  './assets/art/map-chapter2.webp',
  './assets/art/map-chapter3.webp',
  './assets/art/map-realm.webp',
  './assets/art/monster-10-0.webp',
  './assets/art/monster-10-1.webp',
  './assets/art/monster-11-0.webp',
  './assets/art/monster-11-1.webp',
  './assets/art/monster-12-0.webp',
  './assets/art/monster-12-1.webp',
  './assets/art/monster-13-0.webp',
  './assets/art/monster-13-1.webp',
  './assets/art/monster-14-0.webp',
  './assets/art/monster-14-1.webp',
  './assets/art/monster-2-0.webp',
  './assets/art/monster-2-1.webp',
  './assets/art/monster-2-2.webp',
  './assets/art/monster-3-0.webp',
  './assets/art/monster-3-1.webp',
  './assets/art/monster-3-2.webp',
  './assets/art/monster-4-0.webp',
  './assets/art/monster-4-1.webp',
  './assets/art/monster-4-2.webp',
  './assets/art/monster-5-0.webp',
  './assets/art/monster-5-1.webp',
  './assets/art/monster-5-2.webp',
  './assets/art/monster-6-0.webp',
  './assets/art/monster-6-1.webp',
  './assets/art/monster-7-0.webp',
  './assets/art/monster-7-1.webp',
  './assets/art/monster-8-0.webp',
  './assets/art/monster-8-1.webp',
  './assets/art/monster-9-0.webp',
  './assets/art/monster-9-1.webp',
  './assets/art/monster-high-x0.webp',
  './assets/art/monster-high-x1.webp',
  './assets/art/monster-high-x2-0.webp',
  './assets/art/monster-high-x2-1.webp',
  './assets/art/monster-high-x2-2.webp',
  './assets/art/monster-high-x2-3.webp',
  './assets/art/monster-high-x2.webp',
  './assets/art/monster-high-x3.webp',
  './assets/art/monster-low-x0.webp',
  './assets/art/monster-low-x1.webp',
  './assets/art/monster-low-x2.webp',
  './assets/art/monster-low-x3.webp',
  './assets/art/monster-mid-x0.webp',
  './assets/art/monster-mid-x1.webp',
  './assets/art/monster-mid-x2.webp',
  './assets/art/monster-mid-x3.webp',
  './assets/art/monster-mythic-n0.webp',
  './assets/art/monster-mythic-n1.webp',
  './assets/art/monster-mythic-n2.webp',
  './assets/art/monster-mythic-n3.webp',
  './assets/art/monster-rare-n0.webp',
  './assets/art/monster-rare-n1.webp',
  './assets/art/monster-rare-n2.webp',
  './assets/art/monster-rare-n3.webp',
  './assets/art/monster-rare-n4.webp',
  './assets/art/monster-rare-n5.webp',
  './assets/art/monster-rare-n6.webp',
  './assets/art/monster-rare-n7.webp',
  './assets/art/place-belfry.webp',
  './assets/art/place-catacombs.webp',
  './assets/art/place-croupier.webp',
  './assets/art/place-crypt.webp',
  './assets/art/place-foundry.webp',
  './assets/art/place-opera.webp',
  './assets/art/place-spire.webp',
  './assets/art/place-throne.webp',
  './assets/art/portrait-ashen-seraph.webp',
  './assets/art/portrait-crimson-knave.webp',
  './assets/art/portrait-eclipse-walker.webp',
  './assets/art/portrait-fate-gambler.webp',
  './assets/art/portrait-forge-smith.webp',
  './assets/art/portrait-iron-warden.webp',
  './assets/art/portrait-oath-knight.webp',
  './assets/art/portrait-vault-delver.webp',
  './assets/art/potion-0.webp',
  './assets/art/potion-1.webp',
  './assets/art/potion-2.webp',
  './assets/art/potion-3.webp',
  './assets/art/potion-4.webp',
  './assets/art/potion-5.webp',
  './assets/art/potion-6.webp',
  './assets/art/potion-7.webp',
  './assets/art/potion-8.webp',
  './assets/art/potion-9.webp',
  './assets/art/shrine-0.webp',
  './assets/art/skill-ambush-blade.webp',
  './assets/art/skill-bitter-tonic.webp',
  './assets/art/skill-bloodforged-edge.webp',
  './assets/art/skill-crimson-alchemist.webp',
  './assets/art/skill-cutpurse.webp',
  './assets/art/skill-double-draught.webp',
  './assets/art/skill-heavy-hand.webp',
  './assets/art/skill-high-roller.webp',
  './assets/art/skill-iron-knuckles.webp',
  './assets/art/skill-loaded-dice.webp',
  './assets/art/skill-overflow-elixir.webp',
  './assets/art/skill-panacea-vessel.webp',
  './assets/art/skill-runesmith-reforge.webp',
  './assets/art/skill-shadow-gambit.webp',
  './assets/art/skill-sleight-of-hand.webp',
  './assets/art/skill-soothing-salve.webp',
  './assets/art/skill-tempered-steel.webp',
  './assets/art/skill-warlord-bulwark.webp',
  './assets/art/story-ch2-0.webp',
  './assets/art/story-ch2-1.webp',
  './assets/art/story-ch2-2.webp',
  './assets/art/story-scene-0.webp',
  './assets/art/story-scene-1.webp',
  './assets/art/story-scene-2.webp',
  './assets/art/story-scene-3.webp',
  './assets/art/story-scene-4.webp',
  './assets/art/vesper-portrait.webp',
  './assets/art/victory-astral.webp',
  './assets/art/victory-crypt.webp',
  './assets/art/victory-desert.webp',
  './assets/art/victory-foundry.webp',
  './assets/art/victory-swamp.webp',
  './assets/art/victory-throne.webp',
  './assets/art/victory-tutorial.webp',
  './assets/art/victory-verdant.webp',
  './assets/art/weapon-10-0.webp',
  './assets/art/weapon-10-1.webp',
  './assets/art/weapon-2-0.webp',
  './assets/art/weapon-2-1.webp',
  './assets/art/weapon-2-2.webp',
  './assets/art/weapon-3-0.webp',
  './assets/art/weapon-3-1.webp',
  './assets/art/weapon-3-2.webp',
  './assets/art/weapon-4-0.webp',
  './assets/art/weapon-4-1.webp',
  './assets/art/weapon-4-2.webp',
  './assets/art/weapon-5-0.webp',
  './assets/art/weapon-5-1.webp',
  './assets/art/weapon-5-2.webp',
  './assets/art/weapon-6-0.webp',
  './assets/art/weapon-6-1.webp',
  './assets/art/weapon-7-0.webp',
  './assets/art/weapon-7-1.webp',
  './assets/art/weapon-8-0.webp',
  './assets/art/weapon-8-1.webp',
  './assets/art/weapon-9-0.webp',
  './assets/art/weapon-9-1.webp',
  './assets/art/weapon-high-x0.webp',
  './assets/art/weapon-high-x1.webp',
  './assets/art/weapon-high-x2.webp',
  './assets/art/weapon-high-x3.webp',
  './assets/art/weapon-low-x0.webp',
  './assets/art/weapon-low-x1.webp',
  './assets/art/weapon-low-x2.webp',
  './assets/art/weapon-low-x3.webp',
  './assets/art/wpn-artificer-0.webp',
  './assets/art/wpn-artificer-1.webp',
  './assets/art/wpn-artificer-2.webp',
  './assets/art/wpn-artificer-3.webp',
  './assets/art/wpn-artificer-4.webp',
  './assets/art/wpn-artificer-5.webp',
  './assets/art/wpn-artificer-6.webp',
  './assets/art/wpn-artificer-7.webp',
  './assets/art/wpn-bow-0.webp',
  './assets/art/wpn-bow-1.webp',
  './assets/art/wpn-bow-2.webp',
  './assets/art/wpn-bow-3.webp',
  './assets/art/wpn-bow-4.webp',
  './assets/art/wpn-bow-5.webp',
  './assets/art/wpn-bow-6.webp',
  './assets/art/wpn-bow-7.webp',
  './assets/art/wpn-dagger-0.webp',
  './assets/art/wpn-dagger-1.webp',
  './assets/art/wpn-dagger-2.webp',
  './assets/art/wpn-dagger-3.webp',
  './assets/art/wpn-magic-0.webp',
  './assets/art/wpn-magic-1.webp',
  './assets/art/wpn-magic-2.webp',
  './assets/art/wpn-magic-3.webp',
  './assets/art/wpn-magic-4.webp',
  './assets/art/wpn-magic-5.webp',
  './assets/art/wpn-magic-6.webp',
  './assets/art/wpn-magic-7.webp',
  './assets/art/wpn-xbow-0.webp',
  './assets/art/wpn-xbow-1.webp',
  './assets/art/wpn-xbow-2.webp',
  './assets/art/wpn-xbow-3.webp',
  './assets/art/wpn-xbow-4.webp',
  './assets/art/wpn-xbow-5.webp',
  './assets/art/wpn-xbow-6.webp',
  './assets/art/wpn-xbow-7.webp',
  './assets/art/ch2-m10.webp',
  './assets/art/ch2-m11.webp',
  './assets/art/ch2-m12.webp',
  './assets/art/ch2-m13.webp',
  './assets/art/ch2-m6.webp',
  './assets/art/ch2-m7.webp',
  './assets/art/ch2-m8.webp',
  './assets/art/ch2-m9.webp',
  './assets/art/ch2-w4.webp',
  './assets/art/ch2-w5.webp',
  './assets/art/ch2-w6.webp',
  './assets/art/ch3-m1.webp',
  './assets/art/ch3-m10.webp',
  './assets/art/ch3-m11.webp',
  './assets/art/ch3-m12.webp',
  './assets/art/ch3-m13.webp',
  './assets/art/ch3-m14.webp',
  './assets/art/ch3-m15.webp',
  './assets/art/ch3-m16.webp',
  './assets/art/ch3-m2.webp',
  './assets/art/ch3-m3.webp',
  './assets/art/ch3-m4.webp',
  './assets/art/ch3-m5.webp',
  './assets/art/ch3-m6.webp',
  './assets/art/ch3-m7.webp',
  './assets/art/ch3-m8.webp',
  './assets/art/ch3-m9.webp',
  './assets/art/ch3-p1.webp',
  './assets/art/ch3-p2.webp',
  './assets/art/ch3-p3.webp',
  './assets/art/ch3-p4.webp',
  './assets/art/place-amber-menagerie.webp',
  './assets/art/place-ashen-mint.webp',
  './assets/art/place-cinder-cathedral.webp',
  './assets/art/place-citadel-first-deal.webp',
  './assets/art/place-forged-vault.webp',
  './assets/art/place-gate-of-oaths.webp',
  './assets/art/place-hall-of-mirrors.webp',
  './assets/art/place-hollowed-causeway.webp',
  './assets/art/place-proving-grounds.webp',
  './assets/art/place-sanguine-conservatory.webp',
  './assets/art/place-sunscorched.webp',
  './assets/art/place-weeping-belfry.webp',
  './assets/art/prov-lantern.webp',
  './assets/art/prov-ration.webp',
  './assets/art/prov-ward.webp',
  './assets/art/prov-whetstone.webp',
  './assets/art/scroll-apothecary.webp',
  './assets/art/scroll-forge.webp',
  './assets/art/scroll-shadow.webp',
  './assets/art/scroll-sovereign.webp',
  './assets/art/portrait-f-artificer.webp',
  './assets/art/portrait-f-crimson-rogue.webp',
  './assets/art/portrait-f-fate-gambler.webp',
  './assets/art/portrait-f-oath-knight.webp',
];

async function precacheArtInBackground() {
  try {
    const cache = await caches.open(CACHE_NAME);
    const BATCH = 6;
    for (let i = 0; i < ART_ASSETS.length; i += BATCH) {
      const slice = ART_ASSETS.slice(i, i + BATCH);
      await Promise.all(
        slice.map(async (url) => {
          try {
            const hit = await cache.match(url);
            if (hit) return;
            const res = await fetch(url);
            if (res && res.status === 200 && res.type === 'basic') {
              await cache.put(url, res);
            }
          } catch {
            // Skip quietly if offline or interrupted
          }
        })
      );
    }
  } catch {
    // Ignore cache storage errors
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
      .then(() => {
        precacheArtInBackground();
      })
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isCodeOrDoc =
    event.request.mode === 'navigate' ||
    /\.(html|js|css|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    // Network-first for code & HTML so updates appear immediately online, with offline cache fallback
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static artwork assets (fast & offline-ready)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => new Response('', { status: 404, statusText: 'Offline asset unavailable' }));
    })
  );
});
