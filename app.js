/* CartSathi screen wiring. All logic lives in engine.js;
   this file only draws what the engine decides. */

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

  var listEl = document.getElementById("cartList");
  var detailEl = document.getElementById("detail");
  var activeId = null;

  CARTS.forEach(function (cart, i) {
    var det = E.detectReason(cart, STORE);
    var total = E.itemsTotal(cart);
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.className = "cart-card";
    btn.style.animationDelay = (i * 60) + "ms";
    btn.setAttribute("data-id", cart.id);
    var chip = det.blocked
      ? '<span class="chip chip-blocked">Draft ruk gaya</span>'
      : '<span class="chip">' + esc(REASON_SHORT[det.reason]) + "</span>";
    btn.innerHTML =
      '<span class="cc-top"><span class="cc-name">' + esc(cart.buyer.name) + '</span>' +
      '<span class="cc-time">' + ago(cart.minutesAgo) + "</span></span>" +
      '<span class="cc-item">' + esc(cart.items.map(function (it) { return it.name; }).join(" + ")) + "</span>" +
      '<span class="cc-row"><span class="cc-total">' + inr(total) + "</span>" + chip + "</span>";
    btn.addEventListener("click", function () { select(cart.id); });
    li.appendChild(btn);
    listEl.appendChild(li);
  });

  function select(id) {
    activeId = id;
    var cards = listEl.querySelectorAll(".cart-card");
    cards.forEach(function (c) { c.classList.toggle("active", c.getAttribute("data-id") === id); });
    var cart = CARTS.filter(function (c) { return c.id === id; })[0];
    renderDetail(cart);
  }

  function renderDetail(cart) {
    var det = E.detectReason(cart, STORE);
    var total = E.itemsTotal(cart);
    var delivery = E.effectiveDelivery(cart, STORE);

    var rows = cart.items.map(function (it) {
      return "<tr><td>" + esc(it.name) + (it.size ? " · Size " + esc(it.size) : "") + "</td><td>" + inr(it.price) + "</td></tr>";
    }).join("");
    var deliveryRow = delivery === null
      ? '<tr><td>Delivery</td><td>pakka nahi</td></tr>'
      : '<tr><td>Delivery</td><td>' + (delivery === 0 ? "Free" : inr(delivery)) + "</td></tr>";
    var totalRow = delivery === null
      ? '<tr class="total-row"><td>Cart kul</td><td>' + inr(total) + "</td></tr>"
      : '<tr class="total-row"><td>Kul</td><td>' + inr(total + delivery) + "</td></tr>";

    var html =
      "<h3>" + esc(cart.buyer.name) + " ka cart</h3>" +
      '<p class="d-sub">' + ago(cart.minutesAgo) + " chhoota · sample data · kharidne wali ki bhasha: " + LANG_NAME[cart.buyer.lang] + "</p>" +
      '<table class="items-table">' + rows + deliveryRow + totalRow + "</table>";

    if (det.blocked) {
      html +=
        '<div class="blocked-box"><h4>Is cart ka message nahi bana</h4><p>' + esc(det.why) +
        " Pehle store se delivery charge pakka karo — uske baad CartSathi message likh dega.</p></div>";
      detailEl.innerHTML = html;
      return;
    }

    var draft = E.draftMessage(cart, STORE);
    var truth = E.checkDraftTruth(draft.text, cart, STORE);
    var waLink = "https://wa.me/?text=" + encodeURIComponent(draft.text);

    html +=
      '<div class="reason-box"><h4>CartSathi ki samajh — wajah</h4><p><strong>' +
      esc(E.REASON_PLAIN[det.reason]) + "</strong></p><p>" + esc(E.explainReason(cart, STORE, det.reason)) + "</p></div>" +
      '<div class="bubble-wrap"><div class="bubble-label">Taiyaar message · ' + LANG_NAME[draft.lang] + ' · sirf is cart ke numbers</div>' +
      '<div class="bubble">' + esc(draft.text) + "</div>" +
      (truth.ok
        ? '<p class="truth-line">Number jaanch: pass — draft ka har number is cart/store se milta hai (' + truth.checked + " number jaanche).</p>"
        : '<p class="truth-line fail">Number jaanch: FAIL — ye number cart me nahi hai: ' + truth.bad.join(", ") + "</p>") +
      "</div>" +
      '<div class="actions">' +
      '<a class="btn btn-send" id="sendBtn" href="' + waLink + '" target="_blank" rel="noopener">WhatsApp par bhejo</a>' +
      '<button class="btn btn-copy" id="copyBtn" type="button">Message copy karo</button>' +
      "</div>" +
      '<p class="sent-note" id="sentNote">WhatsApp khul gaya hai — wahan ek baar padh kar Send dabana seller ka hi kaam hai. CartSathi apne aap kuch nahi bhejta.</p>';

    detailEl.innerHTML = html;

    document.getElementById("sendBtn").addEventListener("click", function () {
      document.getElementById("sentNote").classList.add("show");
    });
    document.getElementById("copyBtn").addEventListener("click", function () {
      var btn = this;
      function done() { btn.textContent = "Copy ho gaya"; setTimeout(function () { btn.textContent = "Message copy karo"; }, 1800); }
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
  var cardsEl = document.getElementById("benchCards");
  cardsEl.innerHTML =
    '<div class="bench-card"><div class="bc-num">' + res.reasonCorrect + "/40</div><div class=\"bc-label\">wajah sahi pakdi (reason accuracy)</div></div>" +
    '<div class="bench-card"><div class="bc-num">' + res.truthOk + "/" + res.drafted + '</div><div class="bc-label">draft ka har number sach (draft truth)</div></div>' +
    '<div class="bench-card"><div class="bc-num">0</div><div class="bc-label">message apne aap bheje gaye — hamesha zero</div></div>';

  /* Same bench result, repeated as the proof strip on the first screen.
     Presentation only — the numbers come from the res object above. */
  var proofEl = document.getElementById("proofStrip");
  if (proofEl) {
    proofEl.innerHTML =
      '<div class="proof-cell"><div class="bc-num">' + res.reasonCorrect + "/40</div><div class=\"bc-label\">wajah sahi pakdi (reason accuracy)</div></div>" +
      '<div class="proof-cell"><div class="bc-num">' + res.truthOk + "/" + res.drafted + '</div><div class="bc-label">draft ka har number sach (draft truth)</div></div>' +
      '<div class="proof-cell"><div class="bc-num">0</div><div class="bc-label">message apne aap bheje gaye — hamesha zero</div></div>';
  }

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

  select(CARTS[0].id);
})();
