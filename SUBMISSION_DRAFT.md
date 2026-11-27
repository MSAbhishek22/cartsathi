# Code to Cart — Submission Draft (CartSathi)

**Project name:** CartSathi

**One line:** Jo cart chhoot gaya, uska message pehle se likha hua —
kharidne wale ki apni bhasha mein.

**Live prototype:** https://msabhishek22.github.io/cartsathi/

**Public repo:** https://github.com/MSAbhishek22/cartsathi

**Demo video:** (2–3 min screen recording of the live page — to be added
before filing; the video must show the live UI being used, not slides.)

## Short description

CartSathi is built for one seller: a woman running a one-person clothing
store from home, selling kurtis and suits over WhatsApp, taking every
order herself on her phone. Her buyers put a kurti in the cart, see the
delivery charge at checkout, and quietly close the tab. She finds the
abandoned cart hours later, if at all — and by then she does not know
what to write, or in which language, so no follow-up ever goes.

CartSathi is the one screen she opens. For each abandoned cart it works
out the one likely reason the cart was left — delivery-charge shock,
price doubt, size or fit doubt, or just comparing — and writes one short
WhatsApp message for that exact cart: the reason named in plain words,
the true fact that answers it, in the buyer's own language (Hindi,
Hinglish or English). She reads it and taps send. Nothing is ever sent
on its own; the send button only opens WhatsApp with the draft filled
in, and the last tap is hers.

One rule runs the whole app: every figure in a draft comes from that
cart or that store — item price, order total, delivery charge, the
free-delivery line, exchange days. The app checks its own drafts:
every number in the text is matched against the cart's figures, and a
draft that invents a figure fails. If the store data a draft needs is
missing — in the demo, one cart's delivery charge is unknown — the
draft is blocked and the screen says why, instead of handing the seller
a confident message built on a guess.

To keep ourselves honest we shipped a public test set with the code:
CartReason-40, forty sample abandoned carts, each tagged before the
engine ran with the reason it was built to show. On the run of 28 Nov
2026 the engine got the reason right on 38 of 40 carts, and 40 of 40
drafts passed the number check. The two misses are two carts we built
deliberately hard, with signals pointing two ways; they are named in
the repo's results file, not hidden. The live page runs the same test
in the visitor's browser and shows the same numbers. These are
sample-data results — we claim no real users and no recovery rate,
because there are none yet.

The demo store (Kesar Kurtis), its six carts on the main screen and all
forty bench carts are sample data, labelled as such on every screen.

## AI use

The product itself calls no AI model at runtime. The reason detection
is plain, readable rules and the drafts are written from the cart's own
figures by fixed templates in the three languages — deliberately, so
that every number can be checked and every result can be reproduced
exactly, the way the bench reports it. AI assistance (Claude) was used
while building the app: writing and reviewing code, the test set, and
this documentation. The design was studied from public references
listed in the repo's REFERENCES.md; no reference's code or assets were
copied.

## Confirmations

- I joined the KartAI Discord (mandatory for this buildathon) — joined
  on 27 Nov 2026, before the build window opened.
- All work on this project — every line of code, the test set, the
  design and these words — started on or after 28 Nov 2026, 00:00 IST,
  inside the build window. The repo's first commit is dated 28 Nov
  2026, 00:08 IST, and the full commit history is public.
- I am filing solo, as team "Abhi Solo" (M S Abhishek).

## What is still owed before this can be filed

- The 2–3 minute demo video, recorded from the live page.
- (If anything above changes — links, numbers — this draft gets updated
  to match, never the other way round.)
