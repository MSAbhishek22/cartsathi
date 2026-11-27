/* CartSathi — store data and demo carts.
   Everything here is SAMPLE DATA for a fictional demo store.
   It is labelled sample data on every screen of the app.
   No real store, no real buyers. */

var STORE = {
  name: "Kesar Kurtis",
  ownerName: "Sunita",
  ownerLine: "Sunita, Kesar Kurtis",
  deliveryCharge: 49,          // ₹, charged below the free-delivery line
  freeDeliveryAbove: 999,      // ₹, delivery is free at or above this total
  exchangeDays: 7,             // size exchange window, in days
  exchangeFree: true,          // size exchange costs the buyer nothing
  dataUpdatedOn: "28 Nov 2026" // when the store last confirmed these numbers
};

/* A cart:
   id, buyer {name, lang: 'hi' | 'hinglish' | 'en'},
   items [{name, price, size? (null = no size), sizesAvailable? bool}],
   deliveryCharge: the charge this buyer was shown at checkout
                   (null = the store does not know — draft gets blocked),
   signals: what the store's simple records show the buyer did,
   minutesAgo: how long ago the cart was left.
   Demo carts also carry taggedReason — the reason the cart was built
   to show. The engine never reads it; only the bench compares it. */

var DEMO_CARTS = [
  {
    id: "demo-1",
    buyer: { name: "Pooja", lang: "hinglish" },
    items: [{ name: "Gulab Print Kurti", price: 549, size: "M", sizesAvailable: true }],
    deliveryCharge: 49,
    signals: { leftAtDeliveryStep: true, viewedSizeChart: false, swappedSize: false, askedSize: false, askedPrice: false, comparedCount: 1, multipleSessions: false },
    minutesAgo: 42,
    taggedReason: "delivery"
  },
  {
    id: "demo-2",
    buyer: { name: "Rekha", lang: "hi" },
    items: [{ name: "Neel Kamal Suit Set", price: 1149, size: "L", sizesAvailable: true }],
    deliveryCharge: 0,
    signals: { leftAtDeliveryStep: false, viewedSizeChart: true, swappedSize: true, askedSize: true, askedPrice: false, comparedCount: 0, multipleSessions: false },
    minutesAgo: 95,
    taggedReason: "size"
  },
  {
    id: "demo-3",
    buyer: { name: "Ananya", lang: "en" },
    items: [{ name: "Marigold Handwork Kurti", price: 1899, size: "S", sizesAvailable: true }],
    deliveryCharge: 0,
    signals: { leftAtDeliveryStep: false, viewedSizeChart: false, swappedSize: false, askedSize: false, askedPrice: true, comparedCount: 1, multipleSessions: false },
    minutesAgo: 130,
    taggedReason: "price"
  },
  {
    id: "demo-4",
    buyer: { name: "Kavita", lang: "hinglish" },
    items: [{ name: "Haldi Cotton Kurti", price: 649, size: "M", sizesAvailable: true }],
    deliveryCharge: 49,
    signals: { leftAtDeliveryStep: false, viewedSizeChart: false, swappedSize: false, askedSize: false, askedPrice: false, comparedCount: 4, multipleSessions: true },
    minutesAgo: 180,
    taggedReason: "comparing"
  },
  {
    id: "demo-5",
    buyer: { name: "Meena", lang: "hi" },
    items: [{ name: "Bandhej Dupatta Set", price: 799, size: null, sizesAvailable: false }],
    deliveryCharge: null,
    signals: { leftAtDeliveryStep: true, viewedSizeChart: false, swappedSize: false, askedSize: false, askedPrice: false, comparedCount: 0, multipleSessions: false },
    minutesAgo: 240,
    taggedReason: "delivery"
  },
  {
    id: "demo-6",
    buyer: { name: "Farah", lang: "hi" },
    items: [
      { name: "Mor Pankh Kurti", price: 749, size: "M", sizesAvailable: true },
      { name: "Safed Palazzo", price: 550, size: "M", sizesAvailable: true }
    ],
    deliveryCharge: 0,
    signals: { leftAtDeliveryStep: false, viewedSizeChart: true, swappedSize: false, askedSize: true, askedPrice: false, comparedCount: 1, multipleSessions: false },
    minutesAgo: 300,
    taggedReason: "size"
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { STORE: STORE, DEMO_CARTS: DEMO_CARTS };
}
if (typeof window !== "undefined") {
  window.CS_STORE = STORE;
  window.CS_DEMO_CARTS = DEMO_CARTS;
}
