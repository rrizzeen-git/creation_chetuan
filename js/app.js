/* =============================================================================
   CHETUAN CRÉATION : comportement de la page
   -----------------------------------------------------------------------------
   1  Catalogue            4  Reviews, season, contacts     7  Language
   2  WhatsApp message     5  Layers: menu and order sheet  8  Motion
   3  Collection           6  Order sheet                   9  Start

   Nothing here waits for GSAP. Motion is added on top, once the library has
   arrived, and only if the visitor has not asked for less movement.
   ============================================================================= */
(() => {
  "use strict";

  const { t, say, typeset, money, bare, escapeHTML: esc } = I18n;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const html = document.documentElement;
  const comma = () => (I18n.rtl ? "، " : ", ");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const wide = window.matchMedia("(min-width: 900px)");


  /* ===========================================================================
     1. CATALOGUE
     catalog.js is edited by hand: a forgotten field must never leave an empty page.
     (i18n.js reads the file, and puts right the usual typing mistakes.)
     ======================================================================== */

  /* 650, "650 DH", "1 200" and "1 200,50 DH" are all understood, and 1.200 is read as 1200 */
  function toPrice(value) {
    if (typeof value === "number") return value > 0 ? (value < 20 && value % 1 ? Math.round(value * 1000) : value) : null;
    const text = String(value == null ? "" : value).replace(/(\d)[\s.,](?=\d{3}(?!\d))/g, "$1");
    const n = parseFloat((text.match(/\d+(?:[.,]\d+)?/) || [""])[0].replace(",", "."));
    return n > 0 ? n : null;
  }

  const TABS = (CATALOG.tabs || []).filter(Boolean);
  const MESSAGES = (CATALOG.messages || []).filter((r) => r && r.text);
  const ANY_COLOR = Object.values(CATALOG.choice || {});      // "Au choix sur commande"

  const PIECES = (() => {
    const used = new Map();
    return (CATALOG.pieces || [])
      .filter((p) => p && (p.title_fr || p.title_ar))
      .map((p, i) => {
        const id = String(p.id || `piece-${i + 1}`);
        const copies = used.get(id) || 0;           // a block copied without changing its id
        used.set(id, copies + 1);

        const price = toPrice(p.price);
        const promo = toPrice(p.promoPrice);
        const onSale = price !== null && promo !== null && promo < price;
        const due = onSale ? promo : price;
        return {
          ...p, price, due, onSale,
          id: copies ? `${id}-${copies + 1}` : id,
          categories: [].concat(p.category || []),
          views: [p.image].concat(p.images || []).filter((src, k, all) => src && all.indexOf(src) === k),
          off: onSale ? Math.max(1, Math.round((1 - promo / price) * 100)) : 0,
          advance: due !== null && due >= SITE.advanceThresholdMAD ? Math.round(due * SITE.advancePercent / 100) : 0
        };
      })
      .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  })();

  const pieceById = (id) => PIECES.find((p) => p.id === id) || null;

  /* The field in the visitor's language, or in the other one if it was left empty */
  const word = (p, name) => p[`${name}_${I18n.lang}`] || p[`${name}_fr`] || p[`${name}_ar`] || "";
  const shown = (p, name) => esc(typeset(word(p, name)));
  const colorsOf = (p) => [].concat(word(p, "colors")).filter(Boolean);

  const tabLabel = (tab) => tab[I18n.lang] || tab.fr || tab.id;
  const plain = (c) => String(c).trim().toLowerCase();
  const tabHas = (tab, p) => [].concat(tab.categories || []).some((c) => p.categories.some((x) => plain(x) === plain(c)));


  /* ===========================================================================
     2. WHATSAPP MESSAGE
     ======================================================================== */
  const phone = String(SITE.whatsappNumber).replace(/\D/g, "");
  /* Plain spaces, except inside a number: in Arabic, "1 200" would otherwise read "200 1" */
  const whatsapp = (message) =>
    `https://wa.me/${phone}?text=${encodeURIComponent(message.replace(/[\u00A0\u202F](?!\d{3})/g, " "))}`;

  /* Size, height and city are kept from one piece to the next: she types them once. */
  const order = {
    piece: null, mode: "standard", size: "", color: 0,
    guided: true, height: "", measures: "", city: "", note: "", idea: ""
  };
  const isCustom = () => !order.piece || order.mode === "custom";
  const colorName = () => (order.piece && colorsOf(order.piece)[order.color]) || "";

  function orderMessage() {
    const line = (key, value) => `${say(key)}${I18n.rtl ? ":" : " :"} ${value}`;
    const { piece } = order;
    const out = [say("wa.hello")];

    if (piece) {
      const tab = TABS.find((x) => tabHas(x, piece));
      out.push(say("wa.order"), "", `*${word(piece, "title")}*${tab ? ` (${tabLabel(tab)})` : ""}`);
      if (piece.due !== null) {
        const before = piece.onSale ? ` (${say("wa.insteadOf", { price: money(piece.price) })})` : "";
        out.push(line("wa.price", money(piece.due) + before));
      }
    } else {
      out.push(say("wa.bespoke"));
      if (order.idea) out.push("", line("wa.idea", order.idea));
    }

    if (isCustom()) {
      if (piece) out.push(line("wa.size", say("wa.custom")));
      if (order.height) out.push(line("wa.height", order.height));
      if (order.measures) out.push(line("wa.measures", order.measures));
    } else {
      out.push(line("wa.size", order.size || say("wa.together")));
    }
    if (colorName()) out.push(line("wa.color", ANY_COLOR.includes(colorName()) ? say("wa.together") : colorName()));
    if (order.city) out.push(line("wa.city", order.city));
    if (piece && order.note) out.push(line("wa.note", order.note));

    out.push("");
    if (isCustom() && order.guided) out.push(say(order.measures ? "wa.check" : "wa.guided"));
    if (!piece || piece.due === null) out.push(say("wa.priceAsk"));
    out.push(say("wa.thanks"));
    return out.join("\n");
  }


  /* ===========================================================================
     3. COLLECTION
     ======================================================================== */
  const grid = $("#grid");
  const filters = $("#filters");
  const tile = document.createElement("div");       // the bespoke tile that closes an uneven row
  const cards = new Map();
  let activeTab = "all";

  function photoHTML(p, sizes, lazy) {
    const src = String(p.image || "");
    const name = src.replace(/^.*\//, "").replace(/\.\w+$/, "");
    const set = p.webp ? [480, 800, 1200].map((w) => `assets/images/web/${name}-${w}.webp ${w}w`).join(", ") : "";
    return `<img src="${esc(src)}"${set ? ` srcset="${esc(set)}" sizes="${sizes}"` : ""} width="1200" height="1600"${lazy ? ' loading="lazy"' : ""} decoding="async" alt="${shown(p, "title")}${comma()}Chetuan Création">`;
  }

  function tagsHTML(p) {
    const badge = shown(p, "badge");
    const tags = (badge ? `<span class="tag">${badge}</span>` : "")
      + (p.onSale ? `<span class="tag tag--offer">${esc(t("card.offer"))}</span>` : "");
    return tags && `<p class="tags">${tags}</p>`;
  }

  function priceHTML(p) {
    if (p.due === null) {                            // one line, or two on a phone's narrow card: the dot then goes
      return `<p class="price price--ask">${t("card.onOrder").split(" · ").map((x) => `<span>${esc(x)}</span>`).join("<i> · </i>")}</p>`;
    }
    if (!p.onSale) return `<p class="price"><span class="price__now">${money(p.due)}</span></p>`;
    return `<p class="price">
      <span class="price__now"><span class="sr">${esc(t("card.now"))} </span>${money(p.due)}</span>
      <s><span class="sr">${esc(t("card.was"))} </span>${money(p.price)}</s>
      <bdi class="price__off" dir="ltr">-${p.off}%</bdi>
    </p>`;
  }

  function dressCard(node, p) {
    const fabric = esc(typeset(bare(word(p, "fabric"))));
    const cta = esc(t("card.cta"));
    const tags = $(".tags", node);
    if (tags) tags.remove();
    $("img", node).alt = `${typeset(word(p, "title"))}${comma()}Chetuan Création`;
    $(".card__frame", node).insertAdjacentHTML("beforeend", tagsHTML(p));
    $(".card__body", node).innerHTML = `
      <h3 class="card__title">${shown(p, "title")}</h3>
      <p class="card__sub">${shown(p, "subtitle")}</p>
      ${fabric && `<p class="card__fabric">${fabric}</p>`}
      ${priceHTML(p)}
      <button class="link card__cta" type="button" data-piece="${esc(p.id)}" aria-haspopup="dialog"
              aria-label="${cta}${comma()}${shown(p, "title")}">${cta}</button>`;
  }

  function renderCards() {
    if (!PIECES.length) {
      grid.innerHTML = `<p class="grid__empty">${esc(t("col.error"))}</p>`;
      return;
    }
    PIECES.forEach((p) => {
      if (!cards.has(p.id)) {
        const node = document.createElement("article");
        node.className = "card";
        node.innerHTML = `<div class="card__frame">${photoHTML(p, "(min-width: 1480px) 430px, (min-width: 900px) 29vw, 46vw", true)}</div><div class="card__body"></div>`;
        /* With a mouse, the fabric shows through as the card is hovered */
        if (p.views[1] && window.matchMedia("(hover: hover)").matches) {
          $("img", node).insertAdjacentHTML("afterend", `<img class="card__detail" src="${esc(p.views[1])}" width="822" height="1096" loading="lazy" decoding="async" alt="" aria-hidden="true">`);
        }
        cards.set(p.id, node);
      }
      dressCard(cards.get(p.id), p);
    });
    tile.innerHTML = `
      <h3>${t("tile.title")}</h3>
      <p>${esc(t("tile.text"))}</p>
      <button class="link" type="button" data-bespoke aria-haspopup="dialog">${esc(t("tile.cta"))}</button>`;
  }

  const inTab = (p, id) => id === "all" || (id === "promos" ? p.onSale : TABS.some((x) => x.id === id && tabHas(x, p)));

  /* Only tabs that hold at least one piece are shown: Promotions and Ramadan
     appear the day catalog.js gives them something to show. Read aloud: "Tout, 11 pièces". */
  function renderFilters() {
    const tabs = [
      { id: "all", label: t("col.all") },
      ...TABS.map((x) => ({ id: x.id, label: typeset(tabLabel(x)) })),
      { id: "promos", label: t("col.promos") }
    ].map((x) => ({ ...x, count: PIECES.filter((p) => inTab(p, x.id)).length })).filter((x) => x.count);

    filters.hidden = tabs.length < 3;
    filters.innerHTML = tabs.map((x) =>
      `<button type="button" data-tab="${esc(x.id)}" aria-pressed="${x.id === activeTab}">${esc(x.label)}<sup aria-hidden="true">${x.count}</sup><span class="sr"> ${esc(t("col.count", { n: x.count }))}</span></button>`
    ).join("");
  }

  function fillGrid() {
    if (!PIECES.length) return 0;
    const list = PIECES.filter((p) => inTab(p, activeTab));
    const n = list.length;
    tile.className = ["tile", n % 2 && "tile--two", n % 3 && "tile--three", n % 3 === 1 && "tile--span"].filter(Boolean).join(" ");
    grid.replaceChildren(...list.map((p) => cards.get(p.id)), tile);
    return n;
  }

  /* With the keyboard, a tab that is half out of the row comes back into view */
  filters.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) e.target.scrollIntoView({ block: "nearest", inline: "center" });
  });

  function chooseTab(id, button) {
    if (id === activeTab) return;
    activeTab = id;
    $$("button", filters).forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    const smooth = calm.matches ? "auto" : "smooth";
    const box = button.getBoundingClientRect(), row = filters.getBoundingClientRect();
    filters.scrollBy({ left: box.left + box.width / 2 - row.left - row.width / 2, behavior: smooth });
    const n = fillGrid();
    $("#filter-status").textContent = t("col.count", { n });
    Motion.cards(Array.from(grid.children));
  }


  /* ===========================================================================
     4. REVIEWS, SEASON, CONTACTS
     ======================================================================== */
  function renderReviews() {
    $$("#avis, a[href='#avis']").forEach((el) => { el.hidden = !MESSAGES.length; });
    $("#reviews").innerHTML = MESSAGES.map((r) => {
      const arabic = r.lang === "ar";
      const note = r.lang === I18n.lang ? "" : r[`note_${I18n.lang}`];
      return `<figure class="quote">
        <blockquote class="quote__text" lang="${esc(r.lang || "fr")}" dir="${arabic ? "rtl" : "ltr"}">${esc(r.text).replace(/ (?=\S{1,3}$)/, "\u00A0")}</blockquote>
        ${note ? `<p class="quote__note"><b>${esc(t("reviews.note"))}</b>${esc(typeset(note))}</p>` : ""}
        <figcaption class="quote__from">${shown(r, "from")}</figcaption>
      </figure>`;
    }).join("");
  }

  const drop = SITE.seasonalDrop || {};

  function renderSeason() {
    $("#saison").hidden = !drop.enabled;
    $$("[data-season]").forEach((el) => {
      const part = el.dataset.season;
      const text = shown(drop, part);
      el.hidden = !text;
      /* "Collection Ramadan & Offres Privées": the second half in italics */
      el.innerHTML = part === "title" ? text.replace(/ (&amp;\s.+)$/, " <em>$1</em>") : text;
    });
  }

  function renderHero() {
    const show = (button, id, sizes, spare) => {
      const p = pieceById(id) || pieceById(button.dataset.piece) || spare;
      if (!p) return;
      if (button.dataset.piece !== p.id) {
        const img = $("img", button);
        const next = document.createElement("template");
        next.innerHTML = photoHTML(p, sizes, false);
        next.content.firstChild.fetchPriority = img.fetchPriority;
        img.replaceWith(next.content);
        button.dataset.piece = p.id;
      }
      $("img", button).alt = `${typeset(word(p, "title"))}${comma()}Chetuan Création`;
      button.setAttribute("aria-label", typeset(word(p, "title")) + comma() + t("card.cta"));
      const name = $("[data-hero-name]", button);
      if (name) name.textContent = typeset(word(p, "title"));
    };
    const hero = SITE.hero || {};
    show($("#hero-main"), hero.main, "(min-width: 1440px) 480px, (min-width: 900px) 34vw, 82vw", PIECES[0]);
    show($("#hero-side"), hero.side, "(min-width: 900px) 13vw, 34vw", PIECES[1]);
  }

  function renderContacts() {
    const page = String(SITE.facebook || "");
    const isLink = /^https?:\/\//.test(page);
    const links = {
      instagram: SITE.instagram,
      tiktok: SITE.tiktok,
      facebook: !page || isLink ? page : `https://www.facebook.com/search/top?q=${encodeURIComponent(page)}`
    };
    const handles = { instagram: SITE.instagramHandle, tiktok: SITE.tiktokHandle, facebook: isLink ? "Chetuan Creation" : page };

    $$("[data-social]").forEach((a) => {
      a.href = links[a.dataset.social] || "#";
      a.parentElement.hidden = !links[a.dataset.social];
    });
    $$("[data-handle]").forEach((el) => { el.textContent = handles[el.dataset.handle]; });
    $$("[data-wa-number]").forEach((el) => { el.textContent = SITE.whatsappDisplay; });
    $$("[data-email]").forEach((row) => {
      row.hidden = !SITE.email;
      $("a", row).href = `mailto:${SITE.email}`;
      $("a", row).textContent = SITE.email;
    });
  }

  function renderLinks() {
    const messages = { start: say("wa.start"), general: say("wa.general"), drop: say("wa.drop", { title: word(drop, "title") }) };
    $$("[data-wa]").forEach((a) => { a.href = whatsapp(messages[a.dataset.wa]); });
  }


  /* ===========================================================================
     5. LAYERS: MOBILE MENU AND ORDER SHEET
     One at a time. The page behind is inert and locked, focus stays inside, and
     Escape, the backdrop or the phone's Back button all close it.
     ======================================================================== */
  const Layer = (() => {
    const page = $("#page");
    let current = null;
    let ownBack = false;

    const urlFor = (piece) => {
      const query = new URLSearchParams(location.search);
      query.delete("piece");
      if (piece) query.set("piece", piece);
      const search = query.toString();
      return location.pathname + (search ? `?${search}` : "") + location.hash;
    };
    /* A page opened from a folder (file://) refuses some addresses: the state is enough */
    const remember = (method, state, url) => {
      try { history[method](state, "", url); return true; } catch (e) {
        try { history[method](state, ""); return true; } catch (e2) { return false; }
      }
    };

    function open(node, { opener = null, focus = node, state, piece, silent = false }) {
      if (current) hide();
      clearTimeout(node.closing);
      node.hidden = false;
      page.inert = true;
      html.classList.add("is-locked");
      void node.offsetWidth;                        // lets the opening transition run
      node.classList.add("is-open");
      current = { node, opener, focus, pushed: !silent && remember("pushState", state, urlFor(piece)) };
      focus.focus({ preventScroll: true });
    }

    function hide() {
      const { node, opener } = current;
      current = null;
      node.classList.remove("is-open");
      node.closing = setTimeout(() => { node.hidden = true; }, calm.matches ? 0 : 720);
      page.inert = false;
      html.classList.remove("is-locked");
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    }

    function close() {
      if (!current) return;
      const { pushed } = current;
      hide();
      if (pushed) { ownBack = true; history.back(); }
      else remember("replaceState", null, urlFor());
    }

    /* From the menu to a section: the entry made for the menu becomes the section's */
    function leaveTo(hash) {
      const target = $(hash);
      if (current) hide();
      remember("replaceState", null, hash);
      target.scrollIntoView();
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }

    window.addEventListener("popstate", (e) => {
      if (ownBack) { ownBack = false; return; }
      if (current) hide();
      const state = e.state || {};
      if (state.sheet) Sheet.open(pieceById(state.sheet), { silent: true });
    });

    document.addEventListener("keydown", (e) => {
      if (!current || e.isComposing) return;
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      const stops = $$("a[href], button, input, textarea", current.node)
        .filter((el) => el.tabIndex >= 0 && !el.disabled && el.getClientRects().length);
      const here = document.activeElement;
      const lost = !current.node.contains(here);
      if (e.shiftKey && (lost || here === stops[0] || here === current.focus)) { e.preventDefault(); stops[stops.length - 1].focus(); }
      else if (!e.shiftKey && (lost || here === stops[stops.length - 1])) { e.preventDefault(); stops[0].focus(); }
    });

    return { open, close, leaveTo };
  })();


  /* ===========================================================================
     6. ORDER SHEET
     Opens on a piece, or with no piece at all for a bespoke request.
     ======================================================================== */
  const Sheet = (() => {
    const node = $("#sheet"), panel = $("#sheet-panel"), form = $("#order"), link = $("#order-link");
    const inputs = ["height", "measures", "city", "note", "idea"].map((name) => form.elements[name]);
    const SIZES = "(min-width: 900px) min(94vw - 440px, 75vh), (min-width: 600px) 41vw, 100vw";

    /* Kept for the visit: if the page reloads on the way back from WhatsApp, nothing has to be typed again */
    const KEPT = ["mode", "size", "guided", "height", "measures", "city", "idea"];
    const keep = () => { try { sessionStorage.setItem("chetuan-order", JSON.stringify(order, KEPT)); } catch (e) { /* private mode */ } };
    try { Object.assign(order, JSON.parse(sessionStorage.getItem("chetuan-order"))); } catch (e) { /* private mode */ }
    inputs.forEach((input) => { input.value = order[input.name]; });
    form.elements.guided.checked = order.guided;

    const radio = (group, value, label, checked) => `<label>
      <input type="radio" name="${group}" value="${esc(value)}"${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;

    /* Several photos: the main one, then the details. Always opens on the first. */
    let views = [], view = 0;

    function renderViews(photo, piece) {
      const total = views.length;
      const name = (i) => t("a11y.photo", { n: i + 1, total });
      const arrow = (step, key) => `<button class="turn turn--${step < 0 ? "prev" : "next"}" type="button" tabindex="-1" data-turn="${step}" aria-label="${esc(t(key))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>`;
      $("img", photo).insertAdjacentHTML("afterend", views.slice(1).map((src, i) =>
        `<img src="${esc(src)}" width="822" height="1096" decoding="async" alt="${shown(piece, "title")}${comma()}${esc(name(i + 1))}">`).join(""));
      $$("img", photo).forEach((img) => img.classList.add("view"));
      photo.insertAdjacentHTML("beforeend", arrow(-1, "a11y.photoPrev") + arrow(1, "a11y.photoNext")
        + `<p class="count" aria-live="polite"><bdi dir="ltr"></bdi></p><div class="thumbs">${views.map((src, i) =>
          `<button type="button" data-view="${i}" aria-label="${esc(name(i))}">${i ? `<img src="${esc(src)}" width="822" height="1096" decoding="async" alt="">` : photoHTML(piece, "54px", false)}</button>`).join("")}</div>`);
      $(".thumbs img", photo).alt = "";
      showView(0);
    }

    function showView(i) {
      const photo = $("#sheet-photo"), all = $$(".view", photo), next = all[i];
      view = i;
      $(".count bdi", photo).textContent = `${i + 1} / ${views.length}`;
      $$("[data-view]", photo).forEach((b, k) => { if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      const fade = () => {                          // the photo in place stays until the next one is there
        if (view !== i || !next.isConnected) return;
        all.forEach((img) => { img.classList.toggle("is-on", img === next); img.setAttribute("aria-hidden", String(img !== next)); });
      };
      if (!i || next.complete) fade();
      else ["load", "error"].forEach((type) => next.addEventListener(type, fade, { once: true }));
    }
    const turn = (step) => showView((view + step + views.length) % views.length);

    $("#sheet-photo").addEventListener("click", (e) => {
      const b = e.target.closest("[data-view], [data-turn]");
      if (b) { if (b.dataset.view) showView(Number(b.dataset.view)); else turn(Number(b.dataset.turn)); }
    });
    /* Left and Right, except where they already have a use: the fields, the sizes, the two tabs */
    document.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step || views.length < 2 || !node.classList.contains("is-open") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest && e.target.closest("input, textarea, [role='tablist']")) return;
      e.preventDefault();
      turn(I18n.rtl ? -step : step);
      if (e.target.matches("[data-view]")) $(`[data-view="${view}"]`, node).focus();
    });

    function renderPiece() {
      const { piece } = order;
      const photo = $("#sheet-photo");
      node.classList.toggle("is-idea", !piece);
      views = piece && piece.views.length > 1 ? piece.views : [];
      photo.classList.toggle("has-views", !!views.length);
      if (piece) {
        photo.innerHTML = photoHTML(piece, SIZES, true) + tagsHTML(piece);
        if (views.length) renderViews(photo, piece);
        /* the small photo she has just tapped fills the frame while the large one loads */
        const small = cards.has(piece.id) && $("img", cards.get(piece.id));
        photo.style.backgroundImage = small && small.complete && small.currentSrc ? `url("${small.currentSrc}")` : "";
      } else {
        photo.innerHTML = photoHTML({ image: "assets/images/atelier-tanger.jpg", webp: true }, SIZES, true);
        $("img", photo).alt = t("atelier.alt");
        photo.style.backgroundImage = "";
      }
      $("#sheet-title").textContent = piece ? typeset(word(piece, "title")) : t("sheet.bespoke.title");
      $("#sheet-sub").textContent = piece ? typeset(word(piece, "subtitle")) : t("sheet.bespoke.sub");
      $("#sheet-price").innerHTML = piece ? priceHTML(piece) : "";
      const fabric = piece && shown(piece, "fabric");
      const label = t("sheet.fabric");               // "Tissu" is left out when the text already says it
      const named = !fabric || fabric.toLowerCase().includes(label.toLowerCase().replace(/^ال/, ""));
      $("#sheet-fabric").hidden = !fabric;
      $("#sheet-fabric").innerHTML = (named ? "" : `<b>${esc(label)}</b> `) + (fabric || "");

      const colors = piece ? colorsOf(piece) : [];
      $("#color-field").hidden = !colors.length;
      $("#colors").innerHTML = colors.map((c, i) => radio("color", i, typeset(c), i === order.color)).join("");
      $("#sizes").innerHTML = SITE.sizes.map((s) => radio("size", s, s, s === order.size)).join("");
      $("#idea-field").hidden = !!piece;
      $("#note-field").hidden = !piece;
      $("#modes").hidden = !piece;
      $("#cities").innerHTML = t("cities").map((c) => `<option value="${esc(c)}"></option>`).join("");
      renderMode();
    }

    function renderMode() {
      $$("[data-mode]", node).forEach((b) => {
        const on = b.dataset.mode === order.mode;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      $("#panel-standard").hidden = isCustom();
      $("#panel-custom").hidden = !isCustom();
      renderRecap();
    }

    function renderRecap() {
      const { piece } = order;
      const size = !isCustom() ? order.size || t("sheet.sum.tbd")
        : t("sheet.sum.custom") + (order.guided ? comma() + t("sheet.sum.guided") : "");
      const payment = !piece || piece.due === null ? t("sheet.pay.unknown")
        : piece.advance ? t("sheet.pay.advance", { amount: money(piece.advance) }) : t("sheet.pay.cod");
      const rows = [
        ["sheet.sum.piece", piece ? typeset(word(piece, "title")) : t("sheet.bespoke.title")],
        ["card.now", piece && piece.due !== null ? money(piece.due) : ""],
        ["sheet.sum.size", size],
        ["sheet.sum.color", typeset(colorName())],
        ["sheet.sum.city", order.city],
        ["sheet.sum.lead", t("policy.lead.d")],
        ["sheet.sum.delivery", bare(t("policy.delivery.d"))],
        ["sheet.sum.payment", payment, piece && piece.advance ? "is-advance" : ""]
      ];
      $("#recap").innerHTML = rows.filter((row) => row[1]).map(([key, value, mark]) =>
        `<div${mark ? ` class="${mark}"` : ""}><dt>${esc(t(key))}</dt><dd>${esc(value)}</dd></div>`).join("");
      link.href = whatsapp(orderMessage());
      keep();
    }

    function setMode(mode) {
      order.mode = mode;
      renderMode();
    }

    function open(piece, { opener = null, silent = false } = {}) {
      if (piece !== order.piece) {
        order.color = 0;
        order.note = form.elements.note.value = "";
      }
      order.piece = piece;
      settle();
      renderPiece();
      Layer.open(node, { opener, focus: panel, silent, state: { sheet: piece ? piece.id : "bespoke" }, piece: piece && piece.id });
      form.scrollTop = 0;
    }

    form.addEventListener("input", (e) => {
      const { name, value, checked } = e.target;
      if (inputs.includes(e.target)) order[name] = value.trim();
      else if (name === "guided") order.guided = checked;
      else if (name === "color") order.color = Number(value);
      renderRecap();
    });
    /* A size can be taken back: tapping it again clears the choice */
    $("#sizes").addEventListener("click", (e) => {
      if (e.target.name !== "size") return;
      if (order.size === e.target.value) e.target.checked = false;
      order.size = e.target.checked ? e.target.value : "";
      renderRecap();
    });
    $("#sizes").addEventListener("keydown", (e) => {
      if (e.key === " " && e.target.checked) { e.preventDefault(); e.target.click(); }
    });
    form.addEventListener("submit", (e) => { e.preventDefault(); link.click(); });

    const modes = $("#modes");
    modes.addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
    modes.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1, Home: -9, End: 9 }[e.key];
      if (!step) return;
      e.preventDefault();
      const all = $$("[data-mode]", modes);
      const next = all.findIndex((b) => b.dataset.mode === order.mode) + (I18n.rtl && Math.abs(step) === 1 ? -step : step);
      const target = Math.abs(step) === 1 ? all[(next + all.length) % all.length] : all[step < 0 ? 0 : all.length - 1];
      setMode(target.dataset.mode);
      target.focus();
    });

    /* Swipe across the photo to turn to the next one. A finger that goes up or down scrolls, or pulls the sheet. */
    let swipe = null;
    const frame = $("#sheet-photo");
    frame.addEventListener("touchstart", (e) => {
      swipe = views.length > 1 && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, on: false } : null;
    }, { passive: true });
    frame.addEventListener("touchmove", (e) => {
      if (!swipe) return;
      const dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y;
      if (!swipe.on) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
        if (Math.abs(dx) <= Math.abs(dy)) { swipe = null; return; }
        swipe.on = true;
        from = null;                                // sideways: the sheet stays where it is
      }
      if (e.cancelable) e.preventDefault();
      swipe.dx = dx;
    }, { passive: false });
    frame.addEventListener("touchend", () => {
      if (swipe && swipe.on && Math.abs(swipe.dx) > 32) turn((swipe.dx < 0) === !I18n.rtl ? 1 : -1);
      swipe = null;
    });
    frame.addEventListener("touchcancel", () => { swipe = null; });

    /* Phones: pull the sheet down to close it */
    let from = null, pulled = 0, slack = 0;
    const settle = () => { from = null; panel.style.transition = panel.style.transform = ""; };
    panel.addEventListener("touchstart", (e) => {
      settle();                                     // a second finger gives the panel back its place
      const free = !wide.matches && e.touches.length === 1 && form.scrollTop <= 0 && !e.target.closest("input, textarea, .sheet__foot");
      if (free) from = e.touches[0].clientY;
      pulled = 0;
      slack = e.target.closest("button, a, label, .has-views") ? 6 : 0;      // a tap that slips a little is still a tap
    }, { passive: true });
    panel.addEventListener("touchmove", (e) => {
      if (from === null) return;
      const distance = e.touches[0].clientY - from;
      if (!pulled && distance <= 0) { from = null; return; }
      if (!pulled && distance < slack) return;
      if (e.cancelable) e.preventDefault();
      pulled = Math.max(1, distance);
      panel.style.transition = "none";
      panel.style.transform = `translate3d(0, ${pulled}px, 0)`;
    }, { passive: false });
    const release = () => {
      if (from === null) return;
      settle();
      if (pulled > 110) Layer.close();
    };
    panel.addEventListener("touchend", release);
    panel.addEventListener("touchcancel", release);

    return { open };
  })();


  /* ===========================================================================
     7. LANGUAGE
     ======================================================================== */
  function speak(lang, persist) {
    I18n.set(lang, persist);
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === I18n.lang)));
    renderFilters();
    renderCards();
    fillGrid();
    renderReviews();
    renderSeason();
    renderHero();
    renderLinks();
    html.classList.remove("is-translating");
  }

  /* Texts change length from one language to the other: stay at the same paragraph */
  function switchLanguage(lang) {
    if (lang === I18n.lang) return;
    const line = $("#header").getBoundingClientRect().bottom;
    const section = window.scrollY > 40 && $$("main > *").filter((s) => s.getBoundingClientRect().top <= line && !s.hidden).pop();
    const box = section && section.getBoundingClientRect();
    const progress = box && (line - box.top) / box.height;
    speak(lang, true);
    const query = new URLSearchParams(location.search);
    if (query.has("lang")) {                                     // her choice wins over an address in ?lang=
      query.set("lang", lang);
      try { history.replaceState(history.state, "", `?${query}${location.hash}`); } catch (e) { /* opened from a folder */ }
    }
    if (section) {
      const now = section.getBoundingClientRect();
      window.scrollBy({ top: now.top + progress * now.height - line, behavior: "instant" });
    }
    if (!calm.matches && $("#page").animate) $("#page").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: "ease-out" });
    Motion.refresh();
  }


  /* ===========================================================================
     8. MOTION
     ======================================================================== */
  const Motion = (() => {
    let running = false;
    const RISE = { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", overwrite: true, clearProps: "opacity,transform" };

    /* The curtain: about one second in all, then the headline rises into place */
    function intro() {
      const node = $("#intro");
      if (!html.classList.contains("has-intro")) { node.remove(); return; }
      try { sessionStorage.setItem("chetuan-intro", "1"); } catch (e) { /* private mode */ }

      const gone = () => { html.classList.remove("has-intro"); node.remove(); };
      const lift = () => {
        if (!window.gsap) {                         // slow network: the same gesture in plain CSS
          node.classList.add("is-lifting");
          setTimeout(gone, 430);
          return;
        }
        gsap.timeline({ onComplete: gone })
          .to("#intro-mark", { y: -46, opacity: 0, duration: 0.28, ease: "power2.in" }, 0)
          .to("#intro-curtain", { attr: { d: "M0 0L100 0L100 52Q50 94 0 52Z" }, duration: 0.2, ease: "power2.in" }, 0)
          .to("#intro-curtain", { attr: { d: "M0 0L100 0L100 0Q50 0 0 0Z" }, duration: 0.24, ease: "power2.out" }, 0.2);
        hero();
      };
      const pen = $(".intro__pen", node);
      const drawn = pen.getAnimations && pen.getAnimations()[0];
      const deadline = new Promise((done) => setTimeout(done, 580));
      Promise.race([drawn ? drawn.finished.catch(() => {}) : deadline, deadline]).then(lift);
    }

    function hero() {
      gsap.timeline({ defaults: { ease: "expo.out", duration: 1 } })
        .fromTo(".hero__title .line__in", { yPercent: I18n.rtl ? 160 : 118 }, { yPercent: 0, stagger: 0.1, clearProps: "transform" }, 0.14)
        .fromTo("#hero-main", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" }, 0.08)
        .fromTo("#hero-main img", { scale: 1.12 }, { scale: 1, clearProps: "transform" }, 0.08)
        .fromTo(".hero__stage", { "--chalk": 0 }, { "--chalk": 0.75, ease: "power1.inOut", clearProps: "--chalk" }, 0.5)
        .fromTo([".hero__eyebrow", ".hero__sub", ".hero__cta"], { opacity: 0, y: 20 }, { opacity: 1, y: 0, stagger: 0.07, clearProps: "opacity,transform" }, 0.3)
        .fromTo("#hero-side", { opacity: 0, y: 28 }, { opacity: 1, y: 0 }, 0.45);
    }

    /* Only what is still below the screen may start hidden */
    function rise(selector, stagger) {
      const later = $$(selector).filter((n) => n.getBoundingClientRect().top > window.innerHeight * 0.95);
      gsap.set(later, { opacity: 0, y: 26 });
      ScrollTrigger.batch(later, { start: "top 91%", once: true, onEnter: (batch) => gsap.to(batch, { ...RISE, stagger }) });
    }

    /* The pattern draws itself: cutting line first, then seams, then the three measures */
    function pattern() {
      const paper = $("#paper");
      if (paper.getBoundingClientRect().top < window.innerHeight * 0.95) return;
      const cut = $$(".paper__cut path"), dims = $$(".paper__dims path");
      cut.concat(dims).forEach((path) => path.setAttribute("pathLength", "1"));
      gsap.timeline({ scrollTrigger: { trigger: ".paper__draw", start: "top 74%", once: true } })
        .fromTo(cut, { strokeDasharray: "1 1", strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", stagger: 0.14 }, 0)
        .to(cut, { fillOpacity: 1, duration: 0.8, ease: "power1.out" }, 0.8)
        .fromTo([".paper__seam", ".paper__marks", $$(".paper__name")], { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power1.out", stagger: 0.1 }, 0.9)
        .fromTo(dims, { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power3.out", stagger: 0.16 }, 1.1)
        .fromTo($$(".paper__key"), { opacity: 0 }, { opacity: 1, duration: 0.7, stagger: 0.16 }, 1.3)
        .set(cut.concat(dims), { clearProps: "all" });
    }

    function start() {
      if (running || calm.matches || !window.gsap || !window.ScrollTrigger) return;
      running = true;
      gsap.registerPlugin(ScrollTrigger);
      /* A refresh would cut short a scroll that is under way: refresh(true) waits for its end */
      ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,resize" });
      window.addEventListener("load", () => ScrollTrigger.refresh(true));

      rise(".card, .tile", 0.09);
      rise(".collection__head > *, .bespoke__text .title, .steps li, .policy, .atelier__text > *, .season__card > :not(svg), .reviews__head > *, .quote, .story__panel > *", 0.08);
      pattern();

      const drift = (target, a, b, trigger, start) => gsap.fromTo(target, a, { ...b, ease: "none", scrollTrigger: { trigger, start, end: "bottom top", scrub: true } });
      drift(".atelier__arch img", { yPercent: -10.5 }, { yPercent: 0 }, ".atelier__arch", "top bottom");
      gsap.matchMedia().add({ wide: "(min-width: 900px)", narrow: "(max-width: 899px)" }, (context) => {
        drift("#hero-side", { yPercent: 0 }, { yPercent: context.conditions.wide ? -26 : -14 }, ".hero", "top top");
      });
      if (drop.enabled) {
        gsap.fromTo(".season__cc", { strokeDasharray: "1 1", strokeDashoffset: 1 }, {
          strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", clearProps: "strokeDasharray,strokeDashoffset",
          scrollTrigger: { trigger: ".season__card", start: "top 70%", once: true }
        });
      }
      if (document.fonts && document.fonts.addEventListener) {      // a typeface can change the height of the page
        document.fonts.addEventListener("loadingdone", () => ScrollTrigger.refresh(true));
      }
    }

    /* After a filter: every visible piece comes in, none is left waiting for a scroll */
    function showCards(nodes) {
      if (!running) return;
      gsap.fromTo(nodes, { opacity: 0, y: 22 }, { ...RISE, stagger: 0.05 });
      ScrollTrigger.refresh();
    }

    return { intro, start, cards: showCards, refresh: () => { if (running) ScrollTrigger.refresh(); } };
  })();


  /* ===========================================================================
     9. START
     ======================================================================== */

  /* A picture that does not load: the plain .jpg instead of the light version, then one more try
     for a network that has only stumbled. Meanwhile it stays hidden, never a broken icon. */
  const again = (img) => {
    if (img.hasAttribute("srcset")) { img.removeAttribute("srcset"); img.removeAttribute("sizes"); return; }
    img.style.visibility = "hidden";
    if (img.dataset.again) return;
    img.dataset.again = "1";
    img.addEventListener("load", () => { img.style.visibility = ""; }, { once: true });
    setTimeout(() => { img.src = img.getAttribute("src"); }, 1500);
  };
  window.addEventListener("error", (e) => { if (e.target instanceof HTMLImageElement) again(e.target); }, true);
  $$("img").forEach((img) => { if (img.complete && !img.naturalWidth && img.getAttribute("src")) again(img); });      // failed before this file ran

  document.addEventListener("click", (e) => {
    const hit = e.target.closest("[data-piece], [data-bespoke], [data-tab], [data-lang], [data-close]");
    if (!hit) return;
    if (hit.dataset.lang) switchLanguage(hit.dataset.lang);
    else if (hit.dataset.tab) chooseTab(hit.dataset.tab, hit);
    else if (hit.hasAttribute("data-close")) { if (e.detail < 2) Layer.close(); }      // not the end of a double click
    else Sheet.open(pieceById(hit.dataset.piece), { opener: hit });
  });

  const menu = $("#menu"), burger = $("#burger");
  burger.addEventListener("click", () => Layer.open(menu, { opener: burger, focus: $(".close", menu), state: { menu: true } }));
  $$(".menu__nav a").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); Layer.leaveTo(a.hash); }));

  /* The header takes its hairline once the page has moved */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([strip]) => $("#header").classList.toggle("is-stuck", !strip.isIntersecting)).observe($(".strip"));
  }

  /* The messages scroll sideways on small screens only: elsewhere the keyboard skips the row */
  const row = $("#reviews");
  const reach = () => { if (wide.matches) row.removeAttribute("tabindex"); else row.tabIndex = 0; };
  wide.addEventListener("change", reach);
  reach();

  /* The first screen is complete: the typefaces used further down may come (see styles.css, 1) */
  const settle = () => html.classList.add("is-loaded");
  window.addEventListener("load", settle);
  setTimeout(settle, 5000);

  renderContacts();
  speak(I18n.detect(), /[?&]lang=/.test(location.search));
  Motion.intro();
  if (document.readyState === "complete") Motion.start();
  else document.addEventListener("DOMContentLoaded", Motion.start);

  /* A link such as …/?piece=abaya-noire-strass, ready for a Story, opens on that piece */
  const shared = pieceById(new URLSearchParams(location.search).get("piece"));
  if (shared) Sheet.open(shared, { silent: true });
  else if ((history.state || {}).sheet === "bespoke") Sheet.open(null, { silent: true });      // reloaded on that sheet
})();
