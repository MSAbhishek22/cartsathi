/* CartSathi tests (Node, no dependencies).
   Usage: node tests/run-tests.js — exits 1 if anything fails. */

var engine = require("../engine.js");
var data = require("../data.js");
var bench = require("../carts40.js");

var STORE = data.STORE;
var failures = 0;

function check(name, cond, extra) {
  if (cond) { console.log("PASS  " + name); }
  else { failures += 1; console.log("FAIL  " + name + (extra ? " — " + extra : "")); }
}

/* 1. The plan's hero demo: one kurti, ₹49 delivery, left at delivery step. */
var hero = data.DEMO_CARTS[0];
var det = engine.detectReason(hero, STORE);
check("hero demo cart reads as delivery-charge shock", !det.blocked && det.reason === "delivery", JSON.stringify(det));
var draft = engine.draftMessage(hero, STORE);
check("hero draft is written in Hinglish", !draft.blocked && draft.lang === "hinglish");
check("hero draft names the real ₹49 delivery charge", draft.text.indexOf("₹49") !== -1);
check("hero draft names the real ₹549 order total", draft.text.indexOf("₹549") !== -1);
check("hero draft passes the truth check", engine.checkDraftTruth(draft.text, hero, STORE).ok);

/* 2. Every demo draft that exists must pass the truth check. */
data.DEMO_CARTS.forEach(function (cart) {
  var d = engine.draftMessage(cart, STORE);
  if (d.blocked) return;
  var t = engine.checkDraftTruth(d.text, cart, STORE);
  check("demo cart " + cart.id + " draft truth", t.ok, "bad figures: " + t.bad.join(","));
});

/* 3. The truth check must bite: an invented figure fails. */
var lying = "Namaste Pooja ji, aapke liye khaas ₹9999 ka offer hai, sirf aaj!";
check("truth check rejects an invented ₹9999 offer", !engine.checkDraftTruth(lying, hero, STORE).ok);

/* 4. Missing delivery data blocks the draft, with a reason on screen. */
var blockedCart = data.DEMO_CARTS[4];
check("demo-5 has unknown delivery charge", engine.effectiveDelivery(blockedCart, STORE) === null);
var bd = engine.draftMessage(blockedCart, STORE);
check("unknown delivery charge blocks the draft", bd.blocked === true && typeof bd.why === "string" && bd.why.length > 10);

/* 5. Free-delivery carts are never read as delivery-charge shock. */
var freeCart = data.DEMO_CARTS[1]; // ₹1149 suit, above the ₹999 line
check("cart above the free line faces ₹0 delivery", engine.effectiveDelivery(freeCart, STORE) === 0);
var fdet = engine.detectReason(freeCart, STORE);
check("free-delivery size cart reads as size doubt", !fdet.blocked && fdet.reason === "size", JSON.stringify(fdet));

/* 6. Languages: one draft in each of the buyer's languages. */
var hi = engine.draftMessage(data.DEMO_CARTS[5], STORE);
check("Hindi draft is Devanagari", !hi.blocked && /[\u0900-\u097F]/.test(hi.text));
var en = engine.draftMessage(data.DEMO_CARTS[2], STORE);
check("English draft is written for the price cart", !en.blocked && en.reason === "price" && en.lang === "en");

/* 7. Nothing is ever auto-sent: the engine has no send function at all. */
check("engine exposes no send/auto-send function",
  Object.keys(engine).every(function (k) { return !/send/i.test(k); }));

/* 8. The bench set is exactly 40 carts, 10 per reason, all tagged. */
check("CartReason-40 has exactly 40 carts", bench.CARTS40.length === 40, "got " + bench.CARTS40.length);
var counts = {};
bench.CARTS40.forEach(function (c) { counts[c.taggedReason] = (counts[c.taggedReason] || 0) + 1; });
check("10 carts per reason", counts.delivery === 10 && counts.price === 10 && counts.size === 10 && counts.comparing === 10, JSON.stringify(counts));

/* 9. Bench run: draft truth must hold for every draft the engine writes. */
var res = engine.runBench(bench.CARTS40, STORE);
check("every bench draft passes the truth check", res.truthOk === res.drafted, res.truthOk + "/" + res.drafted);
check("bench reason accuracy is at least 35/40", res.reasonCorrect >= 35, "got " + res.reasonCorrect + "/40");
console.log("Bench as run: reason " + res.reasonCorrect + "/40, draft truth " + res.truthOk + "/" + res.drafted);

console.log(failures === 0 ? "\nALL TESTS PASSED" : "\n" + failures + " TEST(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
