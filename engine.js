/* CartSathi engine — reason detection, draft writing, draft truth check.
   Plain rules, no AI calls: the same input always gives the same output,
   which is what makes CartReason-40 measurable.
   Works in the browser (window.CS_ENGINE) and in Node (module.exports). */

function itemsTotal(cart) {
  return cart.items.reduce(function (sum, it) { return sum + it.price; }, 0);
}

/* The delivery charge this buyer actually faces.
   - If the cart's total already reaches the free-delivery line, it is 0.
   - If the cart carries the charge it was shown, that charge is the truth.
   - If nobody knows the charge (null), returns null — the draft is blocked. */
function effectiveDelivery(cart, store) {
  var total = itemsTotal(cart);
  if (total >= store.freeDeliveryAbove) return 0;
  if (cart.deliveryCharge === null || typeof cart.deliveryCharge === "undefined") return null;
  return cart.deliveryCharge;
}

function scoreReasons(cart, store) {
  var total = itemsTotal(cart);
  var delivery = effectiveDelivery(cart, store);
  var s = cart.signals || {};
  var scores = { delivery: 0, price: 0, size: 0, comparing: 0 };
  var hasSizedItem = cart.items.some(function (it) { return it.sizesAvailable; });

  if (delivery !== null && delivery > 0) {
    var share = delivery / (total + delivery);
    if (share >= 0.12) scores.delivery += 3;
    else if (share >= 0.06) scores.delivery += 2;
    else scores.delivery += 1;
    if (s.leftAtDeliveryStep) scores.delivery += 2;
  }
  if (s.askedPrice) scores.price += 3;
  if (total >= 1499) scores.price += 1;
  if (hasSizedItem) {
    if (s.viewedSizeChart) scores.size += 2;
    if (s.swappedSize) scores.size += 2;
    if (s.askedSize) scores.size += 2;
  }
  scores.comparing += Math.min(s.comparedCount || 0, 3);
  if (s.multipleSessions) scores.comparing += 1;
  return scores;
}

var TIE_BREAK = ["delivery", "size", "price", "comparing"];

function detectReason(cart, store) {
  var delivery = effectiveDelivery(cart, store);
  if (delivery === null) {
    return { blocked: true, why: "Is cart ka delivery charge store ke paas pakka nahi hai. Galat number wala message bhejne se achha hai pehle delivery charge pakka kar liya jaye." };
  }
  var scores = scoreReasons(cart, store);
  var best = TIE_BREAK[0];
  TIE_BREAK.forEach(function (r) { if (scores[r] > scores[best]) best = r; });
  return { blocked: false, reason: best, scores: scores };
}

var REASON_PLAIN = {
  delivery: "Delivery charge dekh kar ruki — order chhota hai, uske saamne ₹ wala charge bada laga.",
  price: "Daam par atki — kharidne se pehle rate ki pakki jaankari chahiye thi.",
  size: "Size ka doubt — size chart dekha, par pakka nahi hua ki kaunsa size baithega.",
  comparing: "Abhi sirf dekh-bhaal rahi thi — kai kurtis ghumaa kar dekhi, mann bana nahi."
};

function explainReason(cart, store, reason) {
  var total = itemsTotal(cart);
  var delivery = effectiveDelivery(cart, store);
  if (reason === "delivery") {
    return "Cart kul ₹" + total + " ka hai aur checkout par ₹" + delivery + " delivery alag se dikha. Chhote order par ye charge bada lagta hai, aur kharidne wali delivery wale step par hi ruk gayi.";
  }
  if (reason === "price") {
    return "Kharidne wali ne daam ke baare me poochha tha aur cart ₹" + total + " ka hai. Use chahiye ek pakki baat — kul kitna lagega, upar se kuch aur to nahi.";
  }
  if (reason === "size") {
    return "Usne size chart dekha aur size badal-badal kar dekha. Matlab pasand hai, par size baithega ya nahi — yahi doubt hai.";
  }
  return "Usne kai cheezein ghumaa kar dekhi aur ek se zyada baar aayi. Mann abhi ban raha hai — ek halki si yaad dilana kaam karega, zor nahi.";
}

/* ---------- Draft templates ----------
   Rule: a template may only use figures passed in `f`, and every one of
   those figures comes from this cart or this store — never from memory. */

function figures(cart, store) {
  var total = itemsTotal(cart);
  var delivery = effectiveDelivery(cart, store);
  return {
    buyer: cart.buyer.name,
    store: store.name,
    owner: store.ownerName,
    item: cart.items[0].name,
    itemCount: cart.items.length,
    total: total,
    delivery: delivery,
    grand: total + (delivery || 0),
    freeAbove: store.freeDeliveryAbove,
    toFree: store.freeDeliveryAbove - total,
    days: store.exchangeDays
  };
}

var TEMPLATES = {
  delivery: {
    hinglish: function (f) {
      var t = "Namaste " + f.buyer + " ji, main " + f.store + " se " + f.owner + ". Aapne " + f.item + " cart me rakha tha — order kul ₹" + f.total + " ka hai, bas checkout par ₹" + f.delivery + " delivery alag se dikha, shayad isiliye ruk gayi hongi.";
      if (f.toFree > 0) t += " Ek baat — ₹" + f.toFree + " ka kuch aur add kar dein to delivery bilkul free ho jayegi, kyunki ₹" + f.freeAbove + " se upar delivery hum nahi lete.";
      t += " Lena ho to yahi bata dein, main abhi pack kar dungi.";
      return t;
    },
    hi: function (f) {
      var t = "नमस्ते " + f.buyer + " जी, मैं " + f.store + " से " + f.owner + "। आपने " + f.item + " कार्ट में रखा था — ऑर्डर कुल ₹" + f.total + " का है, बस चेकआउट पर ₹" + f.delivery + " डिलीवरी अलग से दिखा, शायद इसीलिए रुक गई होंगी।";
      if (f.toFree > 0) t += " एक बात — ₹" + f.toFree + " का कुछ और जोड़ दें तो डिलीवरी बिल्कुल मुफ़्त हो जाएगी, क्योंकि ₹" + f.freeAbove + " से ऊपर हम डिलीवरी नहीं लेते।";
      t += " लेना हो तो यहीं बता दें, मैं अभी पैक कर दूँगी।";
      return t;
    },
    en: function (f) {
      var t = "Hello " + f.buyer + ", this is " + f.owner + " from " + f.store + ". You had kept the " + f.item + " in your cart — the order is ₹" + f.total + ", and a ₹" + f.delivery + " delivery charge showed up separately at checkout, which may be where you stopped.";
      if (f.toFree > 0) t += " One thing — add ₹" + f.toFree + " more and delivery becomes free, since we do not charge delivery above ₹" + f.freeAbove + ".";
      t += " If you would like it, just reply here and I will pack it today.";
      return t;
    }
  },
  price: {
    hinglish: function (f) {
      return "Namaste " + f.buyer + " ji, main " + f.store + " se " + f.owner + ". Aapne " + f.item + " ke daam ke baare me poochha tha — pakki baat ye hai: kul ₹" + f.grand + " lagega, iske upar ek paisa bhi nahi. Rate yahi final hai. Lena ho to bata dein, main nikaal kar rakh dungi.";
    },
    hi: function (f) {
      return "नमस्ते " + f.buyer + " जी, मैं " + f.store + " से " + f.owner + "। आपने " + f.item + " के दाम के बारे में पूछा था — पक्की बात यह है: कुल ₹" + f.grand + " लगेगा, इसके ऊपर एक पैसा भी नहीं। रेट यही फ़ाइनल है। लेना हो तो बता दें, मैं निकाल कर रख दूँगी।";
    },
    en: function (f) {
      return "Hello " + f.buyer + ", this is " + f.owner + " from " + f.store + ". You had asked about the price of the " + f.item + " — the plain answer: ₹" + f.grand + " in total, and not a rupee over that. This rate is final. If you would like it, reply here and I will keep it aside for you.";
    }
  },
  size: {
    hinglish: function (f) {
      return "Namaste " + f.buyer + " ji, main " + f.store + " se " + f.owner + ". Aap " + f.item + " ka size dekh rahi thi — ek be-fikr baat: size na baithe to " + f.days + " din ke andar exchange bilkul free hai, koi charge nahi. To galat size ka darr rakhe bina order kar sakti hain. Main size pakka karne me bhi madad kar dungi, bas apna naap bata dein.";
    },
    hi: function (f) {
      return "नमस्ते " + f.buyer + " जी, मैं " + f.store + " से " + f.owner + "। आप " + f.item + " का साइज़ देख रही थीं — एक बेफ़िक्र बात: साइज़ न बैठे तो " + f.days + " दिन के अंदर एक्सचेंज बिल्कुल मुफ़्त है, कोई चार्ज नहीं। ग़लत साइज़ का डर रखे बिना ऑर्डर कर सकती हैं। साइज़ पक्का करने में मैं मदद कर दूँगी, बस अपना नाप बता दें।";
    },
    en: function (f) {
      return "Hello " + f.buyer + ", this is " + f.owner + " from " + f.store + ". You were checking the size for the " + f.item + " — one worry-free thing: if the size does not fit, exchange within " + f.days + " days is completely free, no charge at all. So you can order without fearing a wrong size. I can also help you confirm the size — just tell me your measurement.";
    }
  },
  comparing: {
    hinglish: function (f) {
      return "Namaste " + f.buyer + " ji, main " + f.store + " se " + f.owner + ". Aap kuch kurtis dekh rahi thi — unme se " + f.item + " aapke cart me rakha hai, kul ₹" + f.grand + " padega delivery samet. Koi jaldi nahi, mann bane to yahi bata dein. Aur size ka doubt ho to " + f.days + " din ka free exchange hai hi.";
    },
    hi: function (f) {
      return "नमस्ते " + f.buyer + " जी, मैं " + f.store + " से " + f.owner + "। आप कुछ कुर्तियाँ देख रही थीं — उनमें से " + f.item + " आपके कार्ट में रखा है, कुल ₹" + f.grand + " पड़ेगा डिलीवरी समेत। कोई जल्दी नहीं, मन बने तो यहीं बता दें। और साइज़ का शक हो तो " + f.days + " दिन का मुफ़्त एक्सचेंज है ही।";
    },
    en: function (f) {
      return "Hello " + f.buyer + ", this is " + f.owner + " from " + f.store + ". You were looking through a few kurtis — the " + f.item + " is sitting in your cart, ₹" + f.grand + " in all, delivery included. No hurry at all; reply here whenever your mind is made up. And if size is the doubt, there is a free " + f.days + "-day exchange.";
    }
  }
};

function draftMessage(cart, store) {
  var det = detectReason(cart, store);
  if (det.blocked) return { blocked: true, why: det.why };
  var lang = cart.buyer.lang || "hinglish";
  var text = TEMPLATES[det.reason][lang](figures(cart, store));
  return { blocked: false, reason: det.reason, lang: lang, text: text };
}

/* ---------- Draft truth check ----------
   Every number that appears in a draft must be a figure of this cart or
   this store. A draft that invents a figure fails, however nice it reads. */

function allowedFigures(cart, store) {
  var total = itemsTotal(cart);
  var delivery = effectiveDelivery(cart, store);
  var allowed = {};
  cart.items.forEach(function (it) { allowed[it.price] = true; });
  allowed[total] = true;
  if (delivery !== null) {
    allowed[delivery] = true;
    allowed[total + delivery] = true;
  }
  allowed[store.freeDeliveryAbove] = true;
  if (store.freeDeliveryAbove - total > 0) allowed[store.freeDeliveryAbove - total] = true;
  allowed[store.exchangeDays] = true;
  allowed[store.deliveryCharge] = true;
  return allowed;
}

function extractNumbers(text) {
  var out = [];
  var re = /\d[\d,]*/g, m;
  while ((m = re.exec(text)) !== null) {
    out.push(parseInt(m[0].replace(/,/g, ""), 10));
  }
  return out;
}

function checkDraftTruth(text, cart, store) {
  var allowed = allowedFigures(cart, store);
  var nums = extractNumbers(text);
  var bad = nums.filter(function (n) { return !allowed[n]; });
  return { ok: bad.length === 0, checked: nums.length, bad: bad };
}

/* ---------- CartReason-40 bench ---------- */

function runBench(carts, store) {
  var rows = [];
  var reasonCorrect = 0, truthOk = 0, drafted = 0;
  var perReason = {};
  carts.forEach(function (cart) {
    if (!perReason[cart.taggedReason]) perReason[cart.taggedReason] = { total: 0, correct: 0 };
    perReason[cart.taggedReason].total += 1;
    var det = detectReason(cart, store);
    var got = det.blocked ? "blocked" : det.reason;
    var okReason = got === cart.taggedReason;
    if (okReason) { reasonCorrect += 1; perReason[cart.taggedReason].correct += 1; }
    var truth = null;
    if (!det.blocked) {
      var d = draftMessage(cart, store);
      truth = checkDraftTruth(d.text, cart, store);
      drafted += 1;
      if (truth.ok) truthOk += 1;
    }
    rows.push({ id: cart.id, tagged: cart.taggedReason, got: got, reasonOk: okReason, truthOk: truth ? truth.ok : null, badFigures: truth ? truth.bad : [] });
  });
  return { total: carts.length, reasonCorrect: reasonCorrect, drafted: drafted, truthOk: truthOk, perReason: perReason, rows: rows };
}

var CS_ENGINE = {
  itemsTotal: itemsTotal,
  effectiveDelivery: effectiveDelivery,
  scoreReasons: scoreReasons,
  detectReason: detectReason,
  explainReason: explainReason,
  REASON_PLAIN: REASON_PLAIN,
  draftMessage: draftMessage,
  allowedFigures: allowedFigures,
  checkDraftTruth: checkDraftTruth,
  runBench: runBench
};

if (typeof module !== "undefined" && module.exports) module.exports = CS_ENGINE;
if (typeof window !== "undefined") window.CS_ENGINE = CS_ENGINE;
