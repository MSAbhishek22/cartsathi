/* CartSathi — the seller's phone desk. All logic lives in engine.js;
   this file only draws what the engine decides: a thread wall of
   customers on one side, one big phone on the other, where the
   selected customer's draft sits inside her own chat — unsent. */

(function () {
  var E = window.CS_ENGINE;
  var STORE = window.CS_STORE;
  var CARTS = window.CS_DEMO_CARTS;
  var LANG_NAME = { hi: "Hindi", hinglish: "Hinglish", en: "English" };
  var REASON_SHORT = {
    delivery: "Delivery charge",
    price: "Daam ka doubt",
    size: "Size ka doubt",
    comparing: "Sirf dekh rahi thi"
  };

  function inr(n) { return "₹" + n.toLocaleString("en-IN"); }

  function ago(min) {
    if (min < 60) return min + " min pehle";
    var h = Math.floor(min / 60);
    return h + (h === 1 ? " ghanta pehle" : " ghante pehle");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---- Original CSS garment miniatures, drawn from the sample data.
     Colour family comes from the garment's own name; the silhouette is
     a kurti, a dupatta drape or a palazzo, drawn in pure CSS. ---- */
  var GARMENT_STYLES = [
    { key: "Gulab",    bg: "#D6336C", fg: "#F8BBD0", pat: "dots" },
    { key: "Neel",     bg: "#2B4C9B", fg: "#A9C1F4", pat: "dots" },
    { key: "Marigold", bg: "#E8890C", fg: "#FFE1A8", pat: "dots" },
    { key: "Haldi",    bg: "#C99700", fg: "#FFF0B3", pat: "plain" },
    { key: "Bandhej",  bg: "#A4133C", fg: "#FFFFFF", pat: "bandhej" },
    { key: "Mor",      bg: "#0E7C7B", fg: "#B2DFDB", pat: "dots" },
    { key: "Safed",    bg: "#EFE7D3", fg: "#C9B99B", pat: "plain" }
  ];
  var GARMENT_DEFAULT = { bg: "#7A6C5D", fg: "#E8E0D2", pat: "plain" };

  function garmentStyle(item) {
    for (var i = 0; i < GARMENT_STYLES.length; i++) {
      if (item.name.indexOf(GARMENT_STYLES[i].key) !== -1) return GARMENT_STYLES[i];
    }
    return GARMENT_DEFAULT;
  }
  function garmentShape(item) {
    if (item.name.indexOf("Dupatta") !== -1) return "drape";
    if (item.name.indexOf("Palazzo") !== -1) return "palazzo";
    return "kurti";
  }
  function garmentHTML(item, cls) {
    var st = garmentStyle(item);
    return '<span class="garment g-' + garmentShape(item) + " pat-" + st.pat + " " + (cls || "") + '"' +
      ' style="--g-bg:' + st.bg + ";--g-fg:" + st.fg + '" aria-hidden="true"></span>';
  }
  function garmentsHTML(cart, cls) {
    return cart.items.map(function (it) { return garmentHTML(it, cls); }).join("");
  }
  function avatarHTML(cart) {
    var st = garmentStyle(cart.items[0]);
    return '<span class="avatar" style="--av:' + st.bg + '" aria-hidden="true">' +
      esc(cart.buyer.name.charAt(0)) + "</span>";
  }

  var listEl = document.getElementById("threadList");
  var headEl = document.getElementById("phoneHead");
  var bodyEl = document.getElementById("phoneBody");
  var actionsEl = document.getElementById("deskActions");
  var activeId = null;

  document.getElementById("wallCount").textContent = "· " + CARTS.length + " customer";

  CARTS.forEach(function (cart, i) {
    var det = E.detectReason(cart, STORE);
    var total = E.itemsTotal(cart);
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.className = "thread";
    btn.setAttribute("data-id", cart.id);
    btn.style.animationDelay = (i * 70) + "ms";
    var state = det.blocked
      ? '<span class="stamp-mini">HELD — draft nahi bana</span>'
      : '<span class="chip">' + esc(REASON_SHORT[det.reason]) + "</span>";
    btn.innerHTML =
      '<span class="t-top">' + avatarHTML(cart) +
      '<span class="t-name">' + esc(cart.buyer.name) + "</span>" +
      '<span class="t-time">' + ago(cart.minutesAgo) + "</span></span>" +
      '<span class="t-mid"><span class="t-garments">' + garmentsHTML(cart, "g-thread") + "</span>" +
      '<span class="t-preview">' + esc(cart.items.map(function (it) { return it.name; }).join(" + ")) + "</span></span>" +
      '<span class="t-row"><span class="t-total">cart ' + inr(total) + "</span>" + state + "</span>";
    btn.addEventListener("click", function () { select(cart.id); });
    li.appendChild(btn);
    listEl.appendChild(li);
  });

  function select(id) {
    activeId = id;
    var cards = listEl.querySelectorAll(".thread");
    cards.forEach(function (c) {
      var on = c.getAttribute("data-id") === id;
      c.classList.toggle("active", on);
      if (on) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
    });
    var cart = CARTS.filter(function (c) { return c.id === id; })[0];
    renderPhone(cart);
  }

  function renderPhone(cart) {
    var det = E.detectReason(cart, STORE);
    var total = E.itemsTotal(cart);
    var delivery = E.effectiveDelivery(cart, STORE);
    var step = 0;
    function delay() { return ' style="animation-delay:' + (step++ * 90) + 'ms"'; }

    headEl.innerHTML =
      avatarHTML(cart) +
      '<span class="ph-who"><span class="ph-name">' + esc(cart.buyer.name) + "</span>" +
      '<span class="ph-sub">cart chhoota · ' + ago(cart.minutesAgo) + " · sample chat</span></span>" +
      '<span class="ph-lang">' + LANG_NAME[cart.buyer.lang] + "</span>";

    var html = '<div class="day-chip msg"' + delay() + ">Aaj · sample chat — asal customer nahi</div>";

    cart.items.forEach(function (it) {
      html += '<div class="msg in"' + delay() + '><span class="m-garment">' + garmentHTML(it, "g-bubble") + "</span>" +
        '<span class="m-text"><strong>' + esc(it.name) + "</strong>" +
        (it.size ? " · Size " + esc(it.size) : "") + " — " + inr(it.price) + "</span></div>";
    });

    var deliveryLine = delivery === null ? "Delivery — pakka nahi" :
      (delivery === 0 ? "Delivery — Free" : "Delivery — " + inr(delivery));
    var kulLine = delivery === null ? "Cart kul " + inr(total) : "Kul " + inr(total + delivery);
    html += '<div class="msg in m-total"' + delay() + '><span class="m-text">' + deliveryLine +
      '<br><strong>' + kulLine + "</strong></span></div>";

    if (det.blocked) {
      html += '<div class="held-block msg"' + delay() + '><span class="stamp">Draft Held</span>' +
        "<p><strong>Is chat ka message nahi bana.</strong> " + esc(det.why) +
        " Pehle store se delivery charge pakka karo — uske baad CartSathi message likh dega.</p></div>";
      bodyEl.innerHTML = html;
      actionsEl.innerHTML =
        '<p class="held-note">Is chat ke liye koi send button nahi hai — pehle delivery charge pakka hoga, phir draft banega. Ruka hua draft hi is desk ki imaandari hai.</p>';
      bodyEl.scrollTop = bodyEl.scrollHeight;
      return;
    }

    html += '<div class="note-card msg"' + delay() + '><span class="note-title">CartSathi ki samajh — wajah</span>' +
      "<strong>" + esc(E.REASON_PLAIN[det.reason]) + "</strong><span>" + esc(E.explainReason(cart, STORE, det.reason)) + "</span></div>";

    var draft = E.draftMessage(cart, STORE);
    var truth = E.checkDraftTruth(draft.text, cart, STORE);
    var waLink = "https://wa.me/?text=" + encodeURIComponent(draft.text);

    html += '<div class="draft-chip msg"' + delay() + ">CartSathi ka draft — taiyaar, bheja nahi gaya</div>";
    html += '<div class="msg out"' + delay() + '><span class="m-text">' + esc(draft.text) + "</span>" +
      '<span class="m-foot">Draft · ' + LANG_NAME[draft.lang] + " · Sunita ke bhejne ke liye</span></div>";
    html += truth.ok
      ? '<div class="truth-line msg"' + delay() + ">Number jaanch: PASS — draft ka har number is cart/store se milta hai (" + truth.checked + " number jaanche).</div>"
      : '<div class="truth-line fail msg"' + delay() + ">Number jaanch: FAIL — ye number cart me nahi hai: " + truth.bad.join(", ") + "</div>";

    bodyEl.innerHTML = html;
    bodyEl.scrollTop = bodyEl.scrollHeight;

    actionsEl.innerHTML =
      '<a class="btn-send" id="sendBtn" href="' + waLink + '" target="_blank" rel="noopener">WhatsApp me kholo — bhejo</a>' +
      '<button class="btn-copy" id="copyBtn" type="button">Draft copy karo</button>' +
      '<p class="sent-note" id="sentNote">WhatsApp khul gaya hai — wahan ek baar padh kar Send dabana seller ka hi kaam hai. CartSathi apne aap kuch nahi bhejta.</p>';

    document.getElementById("sendBtn").addEventListener("click", function () {
      document.getElementById("sentNote").classList.add("show");
    });
    document.getElementById("copyBtn").addEventListener("click", function () {
      var btn = this;
      function done() { btn.textContent = "Copy ho gaya"; setTimeout(function () { btn.textContent = "Draft copy karo"; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(draft.text).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = draft.text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) { /* clipboard unavailable */ }
        document.body.removeChild(ta);
        done();
      }
    });
  }

  /* ---- CartReason-40, run live in this browser ---- */
  var res = E.runBench(window.CS_CARTS40, STORE);

  /* The same live numbers are engraved on the desk's brass plate —
     presentation only; every figure comes from the res object above. */
  var plateEl = document.getElementById("brassPlate");
  if (plateEl) {
    plateEl.innerHTML =
      '<span class="bp-item"><b>' + CARTS.length + " carts</b> waiting</span><span class=\"bp-dot\" aria-hidden=\"true\">·</span>" +
      '<span class="bp-item">drafts truth-checked <b>' + res.truthOk + "/" + res.drafted + '</b></span><span class="bp-dot" aria-hidden="true">·</span>' +
      '<span class="bp-item">reasons <b>' + res.reasonCorrect + '/40</b></span><span class="bp-dot" aria-hidden="true">·</span>' +
      '<span class="bp-item"><b>0</b> sent without the seller</span>';
  }

  var cardsEl = document.getElementById("benchCards");
  cardsEl.innerHTML =
    '<div class="bench-card"><div class="bc-num">' + res.reasonCorrect + "/40</div><div class=\"bc-label\">wajah sahi pakdi (reason accuracy)</div></div>" +
    '<div class="bench-card"><div class="bc-num">' + res.truthOk + "/" + res.drafted + '</div><div class="bc-label">draft ka har number sach (draft truth)</div></div>' +
    '<div class="bench-card"><div class="bc-num">0</div><div class="bc-label">message apne aap bheje gaye — hamesha zero</div></div>';

  var tbody = document.querySelector("#benchTable tbody");
  var labels = { delivery: "Delivery charge", price: "Daam ka doubt", size: "Size ka doubt", comparing: "Sirf dekh-bhaal" };
  Object.keys(res.perReason).forEach(function (r) {
    var p = res.perReason[r];
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + labels[r] + "</td><td>" + p.correct + "</td><td>" + p.total + "</td>";
    tbody.appendChild(tr);
  });

  var misses = res.rows.filter(function (r) { return !r.reasonOk; });
  var missEl = document.getElementById("benchMiss");
  if (misses.length) {
    missEl.textContent = "Jo cart engine se chooke, woh bhi yahin likhe hain: " +
      misses.map(function (r) { return r.id + " (" + labels[r.tagged] + " tag tha, engine ne " + labels[r.got] + " kaha)"; }).join("; ") +
      ". Ye dono jaan-bujh kar kathin banaye gaye the — number jo nikla, wahi dikhaya hai.";
  } else {
    missEl.textContent = "Is run me koi cart nahi chooka.";
  }

  /* ---- Scroll reveal (presentation only; final state without motion) ---- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealEls = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  select(CARTS[0].id);
})();
