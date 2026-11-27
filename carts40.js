/* CartReason-40 — the public evaluation set shipped with CartSathi.
   40 sample abandoned carts for the demo clothing store, built by us.
   Each cart is tagged when created with the one reason it was built to
   show, so the true answer is known before the engine runs.
   All names, items and numbers are sample data — no real store,
   no real buyers. */

var NAMES = ["Pooja", "Rekha", "Ananya", "Kavita", "Meena", "Farah", "Sunita", "Geeta",
             "Ritu", "Nisha", "Asha", "Vandana", "Shalini", "Deepa", "Mamta", "Kiran",
             "Suman", "Radha", "Preeti", "Alka"];
var LANGS = ["hinglish", "hi", "en"];
var KURTIS = [
  { name: "Gulab Print Kurti", price: 549 }, { name: "Haldi Cotton Kurti", price: 649 },
  { name: "Mor Pankh Kurti", price: 749 }, { name: "Neel Kamal Kurti", price: 899 },
  { name: "Bandhej Kurti", price: 999 }, { name: "Kesar Silk Kurti", price: 1299 },
  { name: "Marigold Handwork Kurti", price: 1899 }, { name: "Gulnaar Festive Kurti", price: 2199 }
];
var SUITS = [
  { name: "Neel Kamal Suit Set", price: 1149 }, { name: "Gulab Suit Set", price: 1399 },
  { name: "Mor Pankh Suit Set", price: 1599 }
];

function baseSignals() {
  return { leftAtDeliveryStep: false, viewedSizeChart: false, swappedSize: false,
           askedSize: false, askedPrice: false, comparedCount: 0, multipleSessions: false };
}

function makeCart(n, reason, item, signals, deliveryCharge) {
  return {
    id: "cr40-" + (n < 10 ? "0" + n : "" + n),
    buyer: { name: NAMES[(n * 7) % NAMES.length], lang: LANGS[n % 3] },
    items: [{ name: item.name, price: item.price, size: "M", sizesAvailable: true }],
    deliveryCharge: deliveryCharge,
    signals: signals,
    minutesAgo: 30 + n * 11,
    taggedReason: reason
  };
}

function buildBench() {
  var carts = [];
  var n = 0, i, s, item;

  /* 10 delivery-charge carts: small order, ₹49 shown at the last step,
     buyer stopped at the delivery step. */
  for (i = 0; i < 10; i++) {
    n += 1;
    item = KURTIS[i % 4]; // ₹549–₹899 — all below the ₹999 free line
    s = baseSignals();
    s.leftAtDeliveryStep = true;
    if (i % 4 === 3) s.viewedSizeChart = true; // mild noise
    carts.push(makeCart(n, "delivery", item, s, 49));
  }

  /* 10 size-doubt carts: sized items, size chart seen, sizes swapped or
     size asked about. Totals at or above the free line, so delivery is 0
     and cannot confuse the answer. */
  for (i = 0; i < 10; i++) {
    n += 1;
    item = i % 3 === 2 ? SUITS[i % 3] : KURTIS[4 + (i % 4)];
    s = baseSignals();
    s.viewedSizeChart = true;
    if (i % 2 === 0) s.swappedSize = true; else s.askedSize = true;
    if (i % 5 === 4) s.comparedCount = 1; // mild noise
    carts.push(makeCart(n, "size", item, s, 0));
  }

  /* 9 price-doubt carts: buyer asked about the price; costlier pieces,
     above the free-delivery line so delivery stays out of it.
     (The 10th price cart is one of the two hard carts below.) */
  for (i = 0; i < 9; i++) {
    n += 1;
    item = i % 2 === 0 ? KURTIS[6 + (i % 2)] : SUITS[1 + (i % 2)];
    s = baseSignals();
    s.askedPrice = true;
    if (i % 5 === 4) s.viewedSizeChart = true; // noise: chart seen once (size score 2 < price 3+1)
    carts.push(makeCart(n, "price", item, s, 0));
  }

  /* 9 just-comparing carts: several pieces browsed, more than one visit,
     no strong signal anywhere else.
     (The 10th comparing cart is one of the two hard carts below.) */
  for (i = 0; i < 9; i++) {
    n += 1;
    item = KURTIS[4 + (i % 3)]; // ₹999–₹1299 — at/above the free line
    s = baseSignals();
    s.comparedCount = 3 + (i % 2);
    s.multipleSessions = i % 2 === 0;
    carts.push(makeCart(n, "comparing", item, s, 0));
  }

  /* Two honestly hard carts, left in on purpose:
     - cr40-39 is tagged "comparing" but the ₹49 charge on a ₹329 dupatta
       is a big share of the order — the engine may call it delivery.
       That is a fair miss, reported as one.
     - cr40-40 is tagged "price" (she asked the rate) but she also studied
       the size chart and swapped sizes — the engine may call it size. */
  n += 1;
  s = baseSignals();
  s.comparedCount = 2; s.multipleSessions = true; s.leftAtDeliveryStep = false;
  carts.push(makeCart(n, "comparing", { name: "Bandhej Dupatta", price: 329 }, s, 49));
  // note: sizesAvailable must be false for a dupatta — fixed below
  carts[carts.length - 1].items[0].sizesAvailable = false;
  carts[carts.length - 1].items[0].size = null;

  n += 1;
  s = baseSignals();
  s.askedPrice = true; s.viewedSizeChart = true; s.swappedSize = true;
  carts.push(makeCart(n, "price", KURTIS[5], s, 0));

  return carts;
}

var CARTS40 = buildBench();

if (typeof module !== "undefined" && module.exports) module.exports = { CARTS40: CARTS40 };
if (typeof window !== "undefined") window.CS_CARTS40 = CARTS40;
