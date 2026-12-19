/* Flaming Kuma #342 PWA Service Worker
 * - Network-first for same-origin app shell so GitHub Pages updates appear immediately.
 * - Offline cache fallback for installable standalone PWA & ?test_owner=1 mode.
 * - Never intercepts Supabase Auth/REST/Realtime or cross-origin requests.
 */
const CACHE_NAME = 'flaming-kuma-pwa-v35';
const APP_SHELL = [
  './',
  './index.html',
  './kuma-data.js?v=5',
  './kuma-features.js?v=5',
  './role-mode.js?v=8',
  './three.min.js',
  './kuma-ops-v26.js?v=7',
  './kuma-store-4d.js?v=5',
  './kuma-zones-v35.js?v=1',
  './assets/ref/ref-hall.webp',
  './assets/ref/ref-counter.webp',
  './assets/ref/ref-kitchen.webp',
  './assets/items/v35-lemonade4.webp',
  './assets/items/v35-ice-machine.webp',
  './assets/items/v35-kiosk-receipt.webp',
  './assets/items/v35-pos.webp',
  './assets/items/v35-trash-thankyou.webp',
  './assets/items/v35-sofa.webp',
  './assets/items/v35-boxwood-shelf.webp',
  './assets/items/v35-guitar-mirror.webp',
  './assets/items/v35-baby-changer.webp',
  './assets/items/v35-paper-towel.webp',
  './assets/items/v35-spray-bottles.webp',
  './assets/items/v35-open-neon.webp',
  './assets/items/v35-blinds.webp',
  './assets/items/v35-door-lock.webp',
  './assets/items/v35-glass-fridge.webp',
  './assets/items/v35-boba-cooler.webp',
  './assets/items/v35-deep-fryer.webp',
  './assets/items/v35-skewer-cooler.webp',
  './assets/items/v35-breadcrumbs-bin.webp',
  './assets/items/v35-dough-mixer.webp',
  './assets/items/v35-sink3.webp',
  './assets/items/v35-mop-bucket.webp',
  './assets/items/v35-breaker-panel.webp',
  './assets/items/v35-water-heater.webp',
  './assets/items/v35-corner-cart.webp',
  './assets/items/v35-fry-oil.webp',
  './assets/items/v35-chest-freezer.webp',
  './assets/items/v35-reachin-fridge.webp',
  './assets/items/v35-office-utility.webp',
  './assets/items/v35-office-lease.webp',
  './assets/items/v35-office-insurance.webp',
  './assets/items/v35-office-health.webp',
  './kumamainlogo2-transparent.png',
  './manifest.json',
  './manifest-test.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './assets/icons/k-corndog-classic.webp',
  './assets/icons/k-corndog-potato.webp',
  './assets/brand/wordmark.webp',
  './assets/brand/cover-spread.webp',
  './assets/brand/hero-corndogs.webp',
  './assets/brand/hero-sandwiches.webp',
  './assets/brand/hero-combos.webp',
  './assets/brand/hero-tenders-bowls.webp',
  './assets/brand/hero-drinks.webp',
  './assets/brand/hero-eggs-sides.webp',
  './assets/characters/kuma-chef.webp',
  './assets/characters/kuma-barista.webp',
  './assets/characters/kuma-stock.webp',
  './assets/characters/kuma-boss.webp',
  './assets/characters/kuma-mvp.webp',
  './assets/characters/kuma-welcome.webp',
  './assets/characters/kuma-vip.webp',
  './assets/btn-kuma/btn-01-chef.webp',
  './assets/btn-kuma/btn-02-delivery.webp',
  './assets/btn-kuma/btn-03-clockin.webp',
  './assets/btn-kuma/btn-04-alarm.webp',
  './assets/btn-kuma/btn-05-ice.webp',
  './assets/btn-kuma/btn-06-cleaning.webp',
  './assets/btn-kuma/btn-07-pos.webp',
  './assets/btn-kuma/btn-08-trophy.webp',
  './assets/btn-kuma/btn-09-sleepy.webp',
  './assets/btn-kuma/btn-10-party.webp',
  './assets/btn-kuma/btn-11-thermo.webp',
  './assets/btn-kuma/btn-12-boba.webp',
  './assets/npc/cheese-a.webp',
  './assets/npc/cheese-b.webp',
  './assets/npc/delivery-a.webp',
  './assets/npc/delivery-b.webp',
  './assets/npc/kid-a.webp',
  './assets/npc/kid-b.webp',
  './assets/npc/selfie-a.webp',
  './assets/npc/selfie-b.webp',
  './assets/npc/freeze-a.webp',
  './assets/npc/freeze-b.webp',
  './assets/npc/cleaner-a.webp',
  './assets/npc/cleaner-b.webp',
  './assets/npc/ice-smash-a.webp',
  './assets/npc/ice-smash-b.webp',
  './assets/npc/sauce-wash-a.webp',
  './assets/npc/sauce-wash-b.webp',
  './assets/npc/switch-guard-a.webp',
  './assets/npc/switch-guard-b.webp',
  './assets/npc/auto-fan-a.webp',
  './assets/npc/auto-fan-b.webp',
  './assets/npc/skewer-chef-a.webp',
  './assets/npc/skewer-chef-b.webp',
  './assets/npc/rag-mop-a.webp',
  './assets/npc/rag-mop-b.webp',
  './assets/npc/seat-eat-a.webp',
  './assets/npc/seat-eat-b.webp',
  './assets/npc/seat-drink-a.webp',
  './assets/npc/seat-drink-b.webp',
  './assets/npc/staff-walk-1.webp',
  './assets/npc/staff-walk-2.webp',
  './assets/npc/staff-walk-3.webp',
  './assets/npc/staff-walk-4.webp',
  './assets/npc/act-boba-a.webp',
  './assets/npc/act-boba-b.webp',
  './assets/npc/act-fry-a.webp',
  './assets/npc/act-fry-b.webp',
  './assets/equip/fridge-drink.webp',
  './assets/equip/fridge-prep-true.webp',
  './assets/equip/fridge-reachin.webp',
  './assets/equip/freezer-reachin.webp',
  './assets/equip/freezer-chest.webp',
  './assets/equip/fridge-boba.webp',
  './assets/equip/ice-machine.webp',
  './assets/equip/oolong-urn.webp',
  './assets/equip/pos-station.webp',
  './assets/fridge-open/drink.webp',
  './assets/fridge-open/boba.webp',
  './assets/fridge-open/prep.webp',
  './assets/fridge-open/reachin.webp',
  './assets/fridge-open/freezer.webp',
  './assets/fridge-open/chest.webp',
  './assets/restroom/restroom.webp',
  './assets/props/sauce-spicymayo.webp',
  './assets/props/sauce-sweetchili.webp',
  './assets/props/sauce-ketchup.webp',
  './assets/props/sauce-mangohab.webp',
  './assets/props/sauce-bbq.webp',
  './assets/props/sauce-parmgarlic.webp',
  './assets/props/sauce-buffalo.webp',
  './assets/props/sauce-alfredo.webp',
  './assets/props/sauce-yogurt.webp',
  './assets/props/skewers.webp',
  './assets/props/relish-cups.webp',
  './assets/props/cup2oz-spicymayo.webp',
  './assets/props/cup2oz-ranch.webp',
  './assets/props/cup2oz-honeymustard.webp',
  './assets/props/cup2oz-sweetchili.webp',
  './assets/props/cup2oz-marinara.webp',
  './assets/props/cup2oz-kuma.webp',
  './assets/props/cup2oz-buffalo.webp',
  './assets/props/cup2oz-bbq.webp',
  './assets/props/cup2oz-relish.webp',
  './assets/props/cup2oz-giardiniera.webp',
  './assets/props/cup2oz-cheese.webp',
  './assets/props/cup2oz-yogurt.webp',
  './assets/items/item-coke.webp',
  './assets/items/item-diet.webp',
  './assets/items/item-sprite.webp',
  './assets/items/item-water.webp',
  './assets/items/item-parm.webp',
  './assets/items/item-bacon.webp',
  './assets/items/item-mango.webp',
  './assets/items/item-strawberry.webp',
  './assets/items/item-blueberry.webp',
  './assets/items/item-milk.webp',
  './assets/items/item-taro.webp',
  './assets/items/item-syrups.webp',
  './assets/items/item-mozz.webp',
  './assets/items/item-dough.webp',
  './assets/items/item-potato.webp',
  './assets/items/item-sweetpotato.webp',
  './assets/items/item-panko.webp',
  './assets/items/item-rice.webp',
  './assets/items/item-gallon-sauce.webp',
  './assets/items/item-slaw.webp',
  './assets/items/item-tomato-cheese.webp',
  './assets/items/item-fries.webp',
  './assets/items/item-tots.webp',
  './assets/items/item-chicken.webp',
  './assets/items/single-coke.webp',
  './assets/items/single-diet.webp',
  './assets/items/single-sprite.webp',
  './assets/items/single-water.webp',
  './assets/items/single-kuma-gal.webp',
  './assets/items/single-mayo-gal.webp',
  './assets/items/single-soy-gal.webp',
  './assets/items/single-lettuce.webp',
  './assets/items/single-tomato.webp',
  './assets/items/single-cheddar.webp',
  './assets/items/single-tender.webp',
  './assets/items/single-mandu.webp',
  './assets/items/single-ap-flour.webp',
  './assets/items/single-beef-sausage.webp',
  './assets/items/single-black-sugar.webp',
  './assets/items/single-boba-cup.webp',
  './assets/items/single-boba-lid.webp',
  './assets/items/single-boba-straw.webp',
  './assets/items/single-breaker-box.webp',
  './assets/items/single-brown-sugar.webp',
  './assets/items/single-chix-patty.webp',
  './assets/items/single-cup-carrier.webp',
  './assets/items/single-cup2oz-empty.webp',
  './assets/items/single-cup3oz-empty.webp',
  './assets/items/single-dough-mixer.webp',
  './assets/items/single-electric-whisk.webp',
  './assets/items/single-flour-scoop.webp',
  './assets/items/single-frying-oil.webp',
  './assets/items/single-gloves.webp',
  './assets/items/single-guac.webp',
  './assets/items/single-ice-scoop.webp',
  './assets/items/single-ketchup-gal.webp',
  './assets/items/single-knife-strip.webp',
  './assets/items/single-lid2oz.webp',
  './assets/items/single-lid3oz.webp',
  './assets/items/single-long-spoon.webp',
  './assets/items/single-matcha.webp',
  './assets/items/single-milk-gal.webp',
  './assets/items/single-oil-filter.webp',
  './assets/items/single-open-off.webp',
  './assets/items/single-open-on.webp',
  './assets/items/single-out-of-order.webp',
  './assets/items/single-paper-boat.webp',
  './assets/items/single-pitcher-4l.webp',
  './assets/items/single-pizza-flour.webp',
  './assets/items/single-plastic-bag.webp',
  './assets/items/single-postit.webp',
  './assets/items/single-potato-starch.webp',
  './assets/items/single-ranch-gal.webp',
  './assets/items/single-red-stopper.webp',
  './assets/items/single-rice-paddle.webp',
  './assets/items/single-rice.webp',
  './assets/items/single-sandwich-box.webp',
  './assets/items/single-scissors.webp',
  './assets/items/single-spoon.webp',
  './assets/items/single-sriracha.webp',
  './assets/items/single-sugar-bin.webp',
  './assets/items/single-sweet-rice.webp',
  './assets/items/single-syrup-berry.webp',
  './assets/items/single-syrup-blue.webp',
  './assets/items/single-syrup-kiwi.webp',
  './assets/items/single-syrup-mango.webp',
  './assets/items/single-syrup-sugar.webp',
  './assets/items/single-syrup-vanilla.webp',
  './assets/items/single-tape-refill.webp',
  './assets/items/single-taro-btl.webp',
  './assets/items/single-togo-box.webp',
  './assets/items/single-tongs.webp',
  './assets/menus/board-corndog.webp',
  './assets/menus/board-sandwich.webp',
  './assets/menus/board-side-drink.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('flaming-kuma-pwa-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && !url.search.includes('code=') && !url.search.includes('error=')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match('./index.html', { ignoreSearch: true })
            .then((cached) => cached || caches.match('./', { ignoreSearch: true }))
        )
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        }
        return caches.match(req)
          .then((cached) => cached || caches.match(req, { ignoreSearch: true }))
          .then((cached) => cached || res);
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || caches.match(req, { ignoreSearch: true }))
      )
  );
});
