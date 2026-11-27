# REFERENCES.md — CartSathi UI pass (28 Nov 2026)

References-first record, per the standing process (Blueprint Appendix H +
`~/workspace/abhi_22/docs/UI_REFERENCE_REPOS.md`). Every reference below was
actually opened on 28 Nov 2026 before any UI code was written. Patterns and
approach only — no code, template or asset from any reference is used in
this project. CartSathi's identity is its own: cream cloth field, deep
maroon ink, one gold thread line, a serif display face, WhatsApp green
reserved for the single send action.

## 1. 21st.dev — https://21st.dev (Appendix H source)
- **Inspected:** the home page — its component-library framing ("real code,
  ready to ship", components as owned source in the shadcn convention), the
  live component cards with small stats (installs, saves), and the Shimmer
  Button example with its pill shape and single clear label.
- **Useful pattern:** a tool should show its working parts as small,
  labelled, self-contained cards with honest little numbers on them —
  proof sits inside the UI, not in a separate claim.
- **Adapted:** the CartReason-40 panel on the CartSathi page is built as
  stat cards (38/40, 40/40, 0) computed live in the browser, the same way
  21st shows live numbers on its cards. The send action is one pill button
  with one plain label.
- **NOT copied:** no component, no code, no dark theme, no shimmer effect.
  CartSathi is vanilla HTML/CSS/JS, not React/Tailwind.
- **Background study:** 21st's page sits on a plain light field and lets the
  cards carry the colour. Adapted as: our background stays a quiet cream
  field; colour lives in the maroon bench cards and the green send button.

## 2. Godly — https://godly.website (Appendix H source)
- **Inspected:** the curated gallery index ("the best design inspiration on
  the Internet") — a wall of full-bleed site screenshots with almost no
  text; the curation itself is the product.
- **Useful pattern:** when the work is visual, let one strong screen speak
  first and keep the frame silent. Award-level pages open on the product,
  not on an explanation of the product.
- **Adapted:** CartSathi's first screen opens on the headline and then the
  actual working screen (the cart list + the prepared message), not on a
  marketing tour. The tool is visible within the first scroll.
- **NOT copied:** no screenshot, no layout, no site from the gallery.
- **Background study:** gallery entries lean on rich photographic/gradient
  fields behind a single subject. Our field is quieter — a small seller's
  tool must stay readable on a phone in sunlight — so the richness was
  moved into texture (woven-thread lines) instead of imagery.

## 3. One Page Love — https://www.onepagelove.com (Appendix H source)
- **Inspected:** the home page — one-page site gallery with thumbnail-first
  browsing, a typefaces section (Inter, Open Sans, Montserrat…), and its
  own note that a one-pager gives a visitor exactly one page to understand.
- **Useful pattern:** a single page can carry a whole product if the order
  is strict: what it is → the thing itself → proof → honest notes. Their
  typeface shelf confirms plain, highly-legible sans faces for UI text.
- **Adapted:** CartSathi is deliberately one page with that order —
  headline (problem → solution → outcome), the working screen, the
  CartReason-40 proof, then a "saaf-saaf baatein" honesty section. UI text
  uses Inter with system fallbacks (our own choice of weights and sizes).
- **NOT copied:** no template, no thumbnail, no copy from any listed site.
- **Background study:** many one-pagers use a single flat colour field with
  wide margins. Adapted: our cream field is flat and calm at reading
  distance; the gradient warmth is kept at the edges (top glow) so the
  message bubble and tables stay on near-white paper.

## 4. Dark.design — https://dark.design (Appendix H source)
- **Inspected:** the dark-theme gallery index — a dense grid of product
  sites (Linear, Raycast, Vercel among them) showing how dark product UIs
  keep hierarchy with borders and muted panels rather than shadows.
- **Useful pattern:** hierarchy through panel tone and 1px borders, not
  decoration — a lesson that transfers to a light theme: our cart cards and
  detail panel separate by border + tone, with shadows kept very soft.
- **Adapted:** the cart list/detail split uses border-led separation
  (dashed table rules, 1px panel borders, a coloured left rule for the
  selected cart) instead of heavy shadows or gradients.
- **NOT copied:** the dark theme itself (wrong for this user — a home
  seller reading in daylight), any listed site's layout or assets.
- **Background study:** dark galleries use near-black fields with a faint
  top glow. We inverted the value, kept the structure: light cream field,
  faint warm glow at the top edge only.

## 5. Magic UI — https://github.com/magicuidesign/magicui (UI_REFERENCE_REPOS.md, category a)
- **Inspected:** the repo page — 150+ animated components/effects for
  React + Tailwind + Motion (animated beams, marquees, blur-fade reveals,
  shader backgrounds), MIT, actively maintained.
- **Useful pattern:** motion as a landing-page layer with restraint —
  small reveals that guide the eye to the one action, nothing looping for
  its own sake.
- **Adapted:** CartSathi uses exactly two motions, both purposeful: cart
  cards rise in with a short stagger on load (entry), and the draft bubble
  rises when a cart is selected (state change). Both are plain CSS,
  written here, and both are disabled under `prefers-reduced-motion`.
- **NOT copied:** no component or code (theirs is React/Tailwind; ours is
  vanilla), no marquee/beam/shader effects — wrong register for a
  seller's daily tool.
- **Background study:** Magic UI's shader/dither backgrounds are for
  marketing heroes. For a work screen we took the opposite lesson: the
  background must never compete with the message text.

## 6. uiGradients — https://github.com/ghosh/uiGradients (UI_REFERENCE_REPOS.md, category e)
- **Inspected:** the repo — a community collection of named multi-colour
  linear gradients in one `gradients.json`; the dataset teaches how smooth
  two/three-stop fields are built (e.g. their deep-red "Career" ramp).
- **Useful pattern:** a background field reads premium when it is a
  *direction* — a slow two-stop ramp with one warm light source — not a
  rainbow and not a flat fill.
- **Adapted (the background line for this repo):** CartSathi's field is a
  warm dusk ramp rebuilt from the project's own colours — cream
  `#fbf5ea` settling into deep cream `#f4e8d3`, with a soft gold radial
  glow at the top-right like late light on cloth, and a woven-thread
  texture from two repeating 1px CSS line layers (a kurti-seller's own
  motif). No gradient, colour set or asset from uiGradients is used;
  only the construction approach (slow ramp + one glow) was studied.
- **NOT copied:** no named gradient, no hex values from their dataset.

## 3D decision
No 3D is used, plainly: CartSathi's real thing is a one-screen message
tool — a cart, a reason, a draft. A 3D scene would show none of that and
would be decoration only, which the UI-first rule bans. The honest
"signature visual" here is the WhatsApp-style draft bubble with its
number-truth line, computed live.

## Differentiation (Blueprint H.5, ≥4 dimensions)
Palette (maroon/cream/gold vs the references' dark or neutral fields) ·
Type (Fraunces serif display + Hinglish-first copy) · Layout logic
(seller's workbench: list → reason → draft, not a marketing funnel) ·
Motion character (two small purposeful rises, reduced-motion safe) ·
Background treatment (woven-thread cream field, own construction).
