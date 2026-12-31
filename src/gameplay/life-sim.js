import * as THREE from 'three';

/**
 * Lightweight life-simulation layer for the Causeway Bay scene.
 * It deliberately reuses the existing walker, Mixamo crowd and vehicle systems:
 * no second renderer, character rig, or competing physics loop is created.
 */
const SHOP_KINDS = [
  ['Harbour Bakehouse', 'bakery', [['Pineapple bun', 18], ['Egg tart', 16], ['Milk tea', 22]]],
  ['Lantern Café', 'cafe', [['Hong Kong milk tea', 24], ['Iced lemon tea', 28], ['Toast set', 42]]],
  ['Pearl Pharmacy', 'pharmacy', [['First-aid kit', 48], ['Soap', 18], ['Hand cream', 36]]],
  ['Page One Books', 'bookshop', [['Notebook', 22], ['Pencil set', 16], ['Paperback', 68]]],
  ['Good Day Grocer', 'grocery', [['Fruit bag', 32], ['Water', 12], ['Rice pack', 45]]],
  ['Flower Lane', 'florist', [['Small bouquet', 55], ['Orchid', 78], ['Single flower', 18]]],
  ['Needle & Thread', 'tailor', [['Repair service', 80], ['Shirt', 160], ['Trousers', 210]]],
  ['Cycle Works', 'cycle-shop', [['Helmet', 180], ['Bell', 35], ['Bike service', 120]]],
];
// Expose the canonical registry for legacy gameplay modules that still read the global name.
globalThis.SHOP_KINDS = SHOP_KINDS;
const SHOPS = SHOP_KINDS;
const OUTFITS = [
  { name: 'Everyday', top: '#b9d3e3', bottom: '#263b52' },
  { name: 'Streetwear', top: '#e2a44f', bottom: '#24262c' },
  { name: 'Smart casual', top: '#e8e5dc', bottom: '#354c3f' },
  { name: 'Rainy day', top: '#426b91', bottom: '#202a38' },
];
const css = `
#life-hint{position:fixed;left:50%;bottom:7.5%;transform:translateX(-50%);z-index:8;padding:10px 15px;border:1px solid #ffffff45;border-radius:7px;background:#101820e8;color:#fff;font:12px system-ui;letter-spacing:.04em;pointer-events:none;opacity:0;transition:opacity .2s}
#life-hint.show{opacity:1}
#life-panel{position:fixed;z-index:20;inset:0;display:none;place-items:center;background:#05090dd9;color:#f4f1e9;font:14px/1.5 system-ui}
#life-panel.open{display:grid}
#life-card{width:min(540px,calc(100vw - 30px));max-height:82vh;overflow:auto;background:linear-gradient(145deg,#202a31,#10161b);border:1px solid #a6bac044;border-radius:14px;padding:22px;box-shadow:0 18px 70px #0009}
#life-card h2{margin:0 0 5px;font:600 22px Georgia,serif}#life-card p{color:#c3cbd0}
#life-actions{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:16px}
#life-actions button,#life-close{border:1px solid #8296a566;background:#283943;color:#f6f5ef;border-radius:7px;padding:11px;text-align:left;cursor:pointer;font:inherit}
#life-actions button:hover,#life-close:hover{background:#36515d}
#life-close{margin-top:15px;width:100%;text-align:center;background:#151e24}
#life-status{margin-top:12px;color:#e4bf79;font-size:12px}
@media(max-width:480px){#life-actions{grid-template-columns:1fr}}
`;

export function createLifeSim({ walker, footprints = [], vehicles, avatar, people, scene, shot = false }) {
  if (shot) return { update() {}, dispose() {} };
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);
  const hint = document.createElement('div'); hint.id = 'life-hint'; document.body.append(hint);
  const panel = document.createElement('div'); panel.id = 'life-panel';
  panel.innerHTML = '<section id="life-card" role="dialog" aria-modal="true" aria-labelledby="life-title"><h2 id="life-title">Causeway Bay Life</h2><p id="life-copy"></p><div id="life-actions"></div><div id="life-status"></div><button id="life-close" type="button">Close · Esc</button></section>';
  document.body.append(panel);
  const copy = panel.querySelector('#life-copy'), actions = panel.querySelector('#life-actions'), status = panel.querySelector('#life-status');
  const close = () => { panel.classList.remove('open'); active = null; walker.active = wasActive; };
  panel.querySelector('#life-close').addEventListener('click', close);
  let active = null, wasActive = false, money = 850, homeStage = 'awake', outfitIndex = 0, orderCount = 0;
  const shopList = footprints.filter(f => f.h > 0).map((f, i) => {
    const spec = SHOPS[i % SHOPS.length];
    return { x: f.fx + (f.side < 0 ? 2.4 : -2.4), z: (f.z0 + f.z1) / 2, name: spec[0], kind: spec[1], products: spec[2] };
  });
  // Each actual ground-floor building frontage gets a distinct business instance.
  const open = (title, description, items, handler) => {
    active = title; if (!panel.classList.contains('open')) { wasActive = walker.active; walker.active = false; }
    panel.querySelector('#life-title').textContent = title; copy.textContent = description;
    actions.replaceChildren();
    for (const item of items) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = item.label;
      b.addEventListener('click', () => handler(item)); actions.append(b);
    }
    status.textContent = `Wallet: HK$ ${money} · ${orderCount} completed interactions`;
    panel.classList.add('open');
  };
  const shopMenu = shop => open(shop.name, 'A local Causeway Bay business. Choose a service or item; purchases update your in-game wallet.', [
    ...shop.products.map(([name, price]) => ({ label: `${name} · HK$ ${price}`, name, price })),
    { label: 'Ask staff about today’s specials', name: 'special', price: 0 },
  ], item => {
    if (item.name === 'special') { status.textContent = 'Staff: Fresh stock is available today. Thank you for visiting.'; return; }
    if (money < item.price) { status.textContent = 'Not enough funds. Visit another business or return later.'; return; }
    money -= item.price; orderCount++;
    status.textContent = `Purchased ${item.name}. Remaining wallet: HK$ ${money}.`;
  });
  const homeMenu = () => open('Your Hong Kong Apartment', 'Home base · Rest, get ready, and choose what to wear before heading back into the city.', [
    { label: 'Sleep · begin morning routine', action: 'sleep' },
    { label: 'Wake up and get out of bed', action: 'wake' },
    { label: 'Open wardrobe', action: 'wardrobe' },
    { label: 'Check daily routine', action: 'routine' },
  ], item => {
    if (item.action === 'sleep') { homeStage = 'sleeping'; status.textContent = 'Resting. The next wake-up starts the morning routine.'; return; }
    if (item.action === 'wake') { homeStage = 'awake'; orderCount++; status.textContent = 'Morning routine complete: you are ready to leave home.'; return; }
    if (item.action === 'routine') { status.textContent = 'Routine: wake up · get dressed · visit local businesses · explore Causeway Bay · return home.'; return; }
    open('Wardrobe', 'Choose a clothing preset. This records the selected outfit; character material retinting is not yet connected.', OUTFITS.map((o, i) => ({ label: o.name, index: i })), choice => {
      outfitIndex = choice.index; status.textContent = `Selected outfit: ${OUTFITS[outfitIndex].name}. Visual avatar retint is pending.`;
    });
  });
  const nearestShop = () => {
    let best = null, dBest = 5.2;
    for (const s of shopList) { const d = Math.hypot(walker.pos.x - s.x, walker.pos.y - s.z); if (d < dBest) { best = s; dBest = d; } }
    return best;
  };
  const onKey = e => {
    if (e.code === 'Escape' && panel.classList.contains('open')) { close(); return; }
    if (e.repeat || e.code !== 'KeyF' || panel.classList.contains('open') || vehicles?.riding) return;
    const shop = nearestShop();
    if (shop) shopMenu(shop);
  };
  window.addEventListener('keydown', onKey);
  const homeKey = e => {
    if (e.repeat || e.code !== 'KeyH' || panel.classList.contains('open') || vehicles?.riding) return;
    homeMenu();
  };
  window.addEventListener('keydown', homeKey);
  return {
    update() {
      if (panel.classList.contains('open')) return;
      const shop = vehicles?.riding ? null : nearestShop();
      hint.textContent = shop ? `F · Enter ${shop.name}` : 'H · Home & wardrobe';
      hint.classList.toggle('show', !!shop);
    },
    dispose() { window.removeEventListener('keydown', onKey); window.removeEventListener('keydown', homeKey); style.remove(); hint.remove(); panel.remove(); },
    get stats() { return { shops: shopList.length, money, orderCount, homeStage, outfit: OUTFITS[outfitIndex].name }; },
  };
}
