# CartSathi

**Jo cart chhoot gaya, uska message pehle se likha hua — kharidne wale ki apni bhasha mein.**

CartSathi is one screen for one specific seller: a woman running a
one-person clothing store from home — kurtis and suits sold over
WhatsApp — who takes every order herself on her phone. Her buyers add a
kurti to the cart, see the delivery charge at the end, and quietly close
the tab. She sees the abandoned cart hours later, if at all, and even
then she does not know what to write, or in which language.

When a buyer leaves a cart behind, CartSathi writes one short WhatsApp
message for that exact cart — naming the one likely reason it was left
and the true fact that answers it, in the buyer's own language (Hindi,
Hinglish or English). The seller reads it and taps send. **Nothing is
ever sent on its own.**

Live demo: https://msabhishek22.github.io/cartsathi/

## What is in the demo

- A fictional demo store, **Kesar Kurtis**, with its own store data
  (₹49 delivery below ₹999, free delivery above it, 7-day free size
  exchange). All data is sample data, labelled on every screen.
- Six sample abandoned carts. Tap one: CartSathi shows its reason in
  plain words and the prepared draft, in the buyer's language.
- One cart is deliberately left with an unknown delivery charge. Its
  draft is **blocked**, and the screen says why — a seller is never
  handed a confident message built on numbers nobody has confirmed.
- The send button opens WhatsApp with the draft filled in
  (`wa.me` share link). Sending is still the seller's own tap, in
  WhatsApp itself.

## The one rule that runs the whole app

Every figure in a draft must come from that cart or that store at the
moment the draft is written — item price, order total, delivery charge,
free-delivery line, exchange days. No figure is written from memory, a
template or a guess. The page checks this itself: `checkDraftTruth`
pulls every number out of a draft and matches it against the cart's own
figures. A draft that invents a figure fails, however nice it reads.

The engine is plain rules, not a runtime AI call — the same input
always gives the same output, which is what makes the bench below
mean anything.

## CartReason-40

A public evaluation set shipped with the code (`carts40.js`): 40 sample
abandoned carts, each tagged when created with the one reason it was
built to show — delivery-charge shock, price doubt, size or fit doubt,
just comparing — so the true answer is known before the engine runs.
Two carts are deliberately hard (signals pointing two ways); they are
left in, and their misses are reported, not removed.

Latest run (28 Nov 2026, `node bench/run-bench.js`, full rows in
`bench/results.json`):

- **Reason accuracy: 38/40** (delivery 10/10, size 10/10, price 9/10,
  comparing 9/10 — the two misses are the two deliberately hard carts)
- **Draft truth: 40/40** — every number in every draft matched its cart

The live page runs the same bench in the visitor's browser and shows
the same numbers. These are sample-data results, never real-world
recovery rates.

## Run it

- Page: open `index.html`, or serve the folder with any static server.
- Bench: `node bench/run-bench.js`
- Tests: `node tests/run-tests.js` (22 checks: hero demo, truth check
  biting on an invented figure, blocked drafts, free-delivery logic,
  languages, bench integrity)

No dependencies, no build step.

## Files

- `index.html`, `styles.css`, `app.js` — the one screen
- `data.js` — the demo store and its six sample carts
- `engine.js` — reason rules, draft writer, draft truth check, bench
- `carts40.js` — the CartReason-40 evaluation set
- `bench/` — bench runner + `results.json`
- `tests/` — the test suite
- `REFERENCES.md` — the design references studied before the UI was
  written, and what was (and was not) taken from each
- `SUBMISSION_DRAFT.md` — the Code to Cart submission text

## Honest notes

- Built for the Code to Cart buildathon (KartAI), 28–29 Nov 2026. All
  work started on or after 28 Nov 2026, 00:00 IST — the commit history
  shows it.
- No real store, no real buyers, no users, no recovery rate is claimed.
  Other store types are a later version, stated as such, not pitched now.
