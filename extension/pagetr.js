// Translate this page: Subtle's own translator, on this PC. Put into the page only when asked.
// What is on screen goes first; the rest is translated as you scroll; new content as it appears.
// Run again with the same language = show the original / the translation; with another language = translate again.
(() => {
  const target = window.__subtlePageTrTarget || "en";
  let pageLang = window.__subtlePageLang || "und";     // the browser's guess; checked again below from the text
  const AUTO = !!window.__subtlePageAuto;               // started by auto-translate, not by a click
  if (window.__subtlePageTr) { window.__subtlePageTr.run(target); return; }

  // (Dropdown options are translated: their value is pinned first, so the site still gets what it expects.)
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT", "CODE", "PRE",
    "KBD", "SAMP", "SVG", "MATH", "CANVAS", "TEMPLATE", "TITLE", "HEAD", "SUBTLE-PAGETR"]);
  const ATTRS = ["placeholder", "title", "aria-label", "alt"];
  const LETTER = /\p{L}/u;
  const LATIN_ONLY = /^[\p{Script=Latin}\p{N}\p{P}\p{S}\s]*$/u;
  const BATCH_CHARS = 600, BATCH_ITEMS = 25;
  const TOP = window === window.top;
  // The browser's language detector, asked the old way (a callback): inside web pages not every browser
  // returns a promise, and a missing answer must never stop the translation.
  const detect = (text) => new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (!done) { done = true; resolve(r || null); } };
    try {
      const p = chrome.i18n.detectLanguage(text, (r) => { void chrome.runtime.lastError; finish(r); });
      if (p && typeof p.then === "function") p.then(finish, () => finish(null));
    } catch { finish(null); }
    setTimeout(() => finish(null), 1500);
  });
  // Languages not written in Latin letters: on such a page, pieces in plain Latin letters (menus like
  // "Login", "4K", "HD") are already readable for a Latin-letter target and are not sent.
  const NON_LATIN = new Set(["zh", "ja", "ko", "ru", "uk", "bg", "sr", "el", "ar", "fa", "ur", "he", "hi", "bn", "th",
    "ta", "te", "ml", "kn", "mr", "gu", "pa", "km", "lo", "my", "ka", "hy", "am", "si", "ne", "mn", "kk"]);
  const LATIN_TARGET = !NON_LATIN.has(target);

  let lang = target;
  const original = new Map();     // text node -> original text; [element, attribute] key string -> original
  const translated = new Map();   // the same keys -> translated text
  const attrItems = new Map();    // "attr" key -> { el, attr }
  let cache = new Map();          // original text -> translation (same words appear many times on a page)
  const pending = new Set();
  const byBox = new Map();        // a visible element -> items (text nodes or attribute keys) waiting for it
  let showing = "translation", busy = false, sent = 0, done = 0, failed = "", applying = false;

  // ---- the small status pill (top frame only) ----
  let host = null, $ = () => null;
  if (TOP) {
    host = document.createElement("subtle-pagetr");
    host.style.cssText = "all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483647";
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = `<style>
      .p{display:flex;align-items:center;gap:8px;background:rgba(18,20,24,.92);color:#eef;font:500 12px system-ui,Segoe UI,sans-serif;
         padding:7px 8px 7px 12px;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12)}
      button{all:unset;cursor:pointer;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.1)}
      button:hover{background:rgba(255,255,255,.2)} .x{padding:3px 7px} .bad{color:#ff9b94}
    </style><div class="p"><span id="t">Translating…</span><button id="sw">Show original</button><button id="x" class="x" title="Close">✕</button></div>`;
    $ = (id) => root.getElementById(id);
    $("sw").onclick = () => toggle();
    $("x").onclick = () => host.remove();   // (shown only once there is something to say)
  }
  function pill() {
    if (!host) return;
    if (!host.isConnected) document.documentElement.appendChild(host);
    const t = $("t");
    t.className = failed ? "bad" : "";
    if (failed) t.textContent = failed;
    else if (showing === "original") t.textContent = "Original";
    else if (done < sent) t.textContent = `Translating… ${done}/${sent}`;
    else t.textContent = "Translated by Subtle";
    $("sw").textContent = showing === "original" ? "Show translation" : "Show original";
  }

  // ---- finding text (also inside shadow roots) ----
  function skipped(el) {
    for (; el; el = el.parentElement || el.getRootNode()?.host) {
      if (SKIP.has(el.tagName) || el.isContentEditable || el.getAttribute?.("translate") === "no"
          || el.classList?.contains("notranslate")) return true;
    }
    return false;
  }
  function worth(text) {
    const t = text && text.trim();
    if (!t || !LETTER.test(t)) return false;
    return t.length >= 2 || !LATIN_ONLY.test(t);   // one Chinese/Japanese character can be a whole word
  }
  // The element whose position on screen decides when to translate: the nearest one with a size.
  function boxOf(el) {
    const select = el.closest?.("select");   // options are never "on screen": go by their dropdown
    if (select) return select;
    for (let e = el; e; e = e.parentElement || e.getRootNode()?.host) {
      if (e.getClientRects().length) return e;
    }
    return el;
  }
  function wait(item, el) {
    const box = boxOf(el);
    if (!byBox.has(box)) { byBox.set(box, []); seen.observe(box); }
    byBox.get(box).push(item);
  }

  const watchedRoots = new WeakSet();
  function collect(rootNode) {
    if (!rootNode) return;
    const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = rootNode.nodeType === 3 ? rootNode : walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) {
        if (!original.has(n) && !pending.has(n) && worth(n.nodeValue) && !skipped(n.parentElement)) wait(n, n.parentElement);
        continue;
      }
      if (n.shadowRoot && !watchedRoots.has(n.shadowRoot)) {   // open shadow roots: their text and their changes
        watchedRoots.add(n.shadowRoot);
        collect(n.shadowRoot);
        changes.observe(n.shadowRoot, { childList: true, subtree: true, characterData: true });
      }
      for (const a of ATTRS) {
        const v = n.getAttribute(a);
        if (!v || !worth(v) || (a === "title" && n.tagName === "SUBTLE-PAGETR")) continue;
        const key = attrKey(n, a);
        if (original.has(key) || pending.has(key) || skipped(n.parentElement) && a !== "placeholder") continue;
        attrItems.set(key, { el: n, attr: a });
        wait(key, n);
      }
      if ((n.tagName === "OPTGROUP" || n.tagName === "OPTION") && worth(n.getAttribute("label"))) {
        const key = attrKey(n, "label");
        if (!original.has(key) && !pending.has(key)) { attrItems.set(key, { el: n, attr: "label" }); wait(key, n); }
      }
      if (n.tagName === "INPUT" && /^(button|submit|reset)$/i.test(n.type) && worth(n.value)) {
        const key = attrKey(n, "value");
        if (!original.has(key) && !pending.has(key)) { attrItems.set(key, { el: n, attr: "value" }); wait(key, n); }
      }
    }
  }
  const ids = new WeakMap(); let nextId = 0;
  function attrKey(el, attr) {
    if (!ids.has(el)) ids.set(el, ++nextId);
    return `a${ids.get(el)}:${attr}`;
  }
  const textOf = (item) => typeof item === "string"
    ? (attrItems.get(item)?.el.getAttribute(attrItems.get(item).attr) ?? (attrItems.get(item)?.attr === "value" ? attrItems.get(item).el.value : ""))
    : item.nodeValue;

  // Elements on screen (or close to it) hand their text to the queue.
  const queue = [];
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      const items = byBox.get(e.target) || [];
      byBox.delete(e.target);
      for (const it of items) if (!pending.has(it)) { pending.add(it); queue.push(it); sent++; }
    }
    pump();
  }, { rootMargin: "1000px 0px" });

  // ---- translating ----
  async function pump() {
    if (busy) return;
    busy = true;
    try {
      while (queue.length && showing === "translation") {
        const want = lang;
        const batch = [], texts = [];
        let chars = 0;
        while (queue.length && batch.length < BATCH_ITEMS && chars < BATCH_CHARS) {
          const it = queue.shift();
          const key = (textOf(it) || "").trim();
          if (!key) { pending.delete(it); done++; continue; }
          if (cache.has(key)) { apply(it, cache.get(key)); continue; }
          batch.push(it);
          if (!texts.includes(key)) { texts.push(key); chars += key.length; }
        }
        pill();
        if (!texts.length) continue;
        // Skip what is already in the wanted language (the browser's own detector, on this PC).
        const keep = await Promise.all(texts.map((t) => {
          if (LATIN_TARGET && !NON_LATIN.has(want) && NON_LATIN.has(pageLang) && LATIN_ONLY.test(t)) return false;
          if (t.length < 24) return want === pageLang && LATIN_ONLY.test(t) ? false : true;
          return detect(t).then((r) => !(r?.isReliable && r.languages?.[0]?.language === want));
        }));
        const ask = texts.filter((_, i) => keep[i]);
        texts.forEach((t, i) => { if (!keep[i]) cache.set(t, t); });
        if (ask.length) {
          const r = await chrome.runtime.sendMessage({ cmd: "page-translate", texts: ask, target: want })
            .catch((e) => ({ error: String(e) }));
          if (want !== lang) { batch.forEach((it) => pending.delete(it)); continue; }  // language changed meanwhile
          if (!r || r.error) {
            failed = r?.error || "Subtle did not answer.";
            batch.forEach((it) => pending.delete(it));
            done = sent; pill();
            return;
          }
          failed = "";
          ask.forEach((t, i) => cache.set(t, r.out[i] || t));
        }
        for (const it of batch) apply(it, cache.get((textOf(it) || "").trim()));
      }
    } finally {
      busy = false;
      pill();
    }
  }

  function setText(it, v) {
    applying = true;
    if (typeof it === "string") {
      const a = attrItems.get(it);
      if (a) a.attr === "value" ? (a.el.value = v) : a.el.setAttribute(a.attr, v);
    } else {
      // An option without a value sends its text: keep sending the original text.
      const opt = it.parentElement?.closest?.("option");
      if (opt && !opt.hasAttribute("value")) opt.setAttribute("value", opt.value);
      it.nodeValue = v;
    }
    applying = false;
  }
  function apply(it, text) {
    pending.delete(it);
    done++;
    if (text == null || (typeof it !== "string" && !it.isConnected)) return;
    const v = textOf(it);
    if (!original.has(it)) original.set(it, v);
    const out = (v.match(/^\s*/)[0]) + text + (v.match(/\s*$/)[0]);
    translated.set(it, out);
    if (showing === "translation") setText(it, out);
  }

  // ---- new content (infinite scroll, chats, comments, menus) ----
  let later = 0;
  const roots = new Set();
  const changes = new MutationObserver((list) => {
    if (applying) return;
    for (const m of list) {
      if (m.type === "characterData") {
        const n = m.target;   // the page changed a text we translated: translate its new text
        if (translated.has(n) && n.nodeValue !== translated.get(n) && n.nodeValue !== original.get(n)) {
          original.delete(n); translated.delete(n);
          roots.add(n);
        }
      }
      for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) roots.add(n);
    }
    if (!roots.size) return;
    clearTimeout(later);
    later = setTimeout(() => {
      if (showing !== "translation") return;
      for (const r of roots) if (r.isConnected) collect(r.nodeType === 3 ? r : r);
      roots.clear();
    }, 250);
  });

  function toggle() {
    showing = showing === "translation" ? "original" : "translation";
    // "Show original" also stops this tab from translating the next pages; "Show translation" resumes it.
    if (TOP) chrome.runtime.sendMessage({ cmd: "page-keep", lang: showing === "translation" ? lang : "" }).catch(() => {});
    for (const [it, v] of (showing === "original" ? original : translated)) setText(it, v);
    if (showing === "translation") pump();
    pill();
  }

  // Another language: back to the original, then translate everything again.
  function run(newLang) {
    if (newLang === lang) return toggle();
    lang = newLang;
    if (TOP) chrome.runtime.sendMessage({ cmd: "page-keep", lang }).catch(() => {});
    for (const [it, v] of original) setText(it, v);
    const items = [...original.keys()];
    original.clear(); translated.clear(); cache = new Map(); queue.length = 0; pending.clear();
    sent = done = 0; failed = ""; showing = "translation";
    for (const it of items) if (typeof it === "string" || it.isConnected) { pending.add(it); queue.push(it); sent++; }
    collect(document.body);
    translateTitle();
    pump();
  }

  function translateTitle() {
    if (!TOP) return;
    if (!window.__subtleTitle) window.__subtleTitle = document.title;
    const t = window.__subtleTitle;
    if (t && worth(t) && !(LATIN_TARGET && (NON_LATIN.has(pageLang) || pageLang === lang) && LATIN_ONLY.test(t))) {
      chrome.runtime.sendMessage({ cmd: "page-translate", texts: [t], target: lang })
        .then((r) => { if (r?.out?.[0]) document.title = r.out[0]; }).catch(() => {});
    }
  }

  let started = false;
  function start() {
    if (started) return;
    started = true;
    changes.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    collect(document.body);
    translateTitle();
    pill();
  }
  window.__subtlePageTr = { run: (l) => started ? run(l) : (lang = l, start()), recheck: () => started || decide(),
    off: () => { if (started && showing === "translation") toggle(); } };   // Subtle was switched off: the original

  // Which language is the page in? The text on it decides (the browser's own detector, on this PC);
  // the browser's tab guess is only a fallback (it is often "unknown" right after a page loads).
  async function decide() {
    const sample = (document.body?.innerText || "").replace(/\s+/g, " ").slice(0, 4000);
    if (sample.trim().length >= 20) {
      const r = await detect(sample);
      const top = r?.languages?.[0];
      if (top && top.language && top.language !== "und" && (r.isReliable || top.percentage >= 60)) {
        pageLang = top.language.split("-")[0];
      } else if (AUTO && pageLang === target) {
        pageLang = "und";   // mixed or unclear text: try (pieces already in your language are skipped anyway)
      }
    }
    if (pageLang !== target) return start();
    if (AUTO || !host) return;          // auto-translate: a page already in your language is left alone, quietly
    // A click on a page already in that language: say so, with a way to translate anyway (mixed pages).
    document.documentElement.appendChild(host);
    $("t").textContent = `This page is already in ${new Intl.DisplayNames(["en"], { type: "language" }).of(target) || target}`;
    $("sw").textContent = "Translate anyway";
    $("sw").onclick = () => { $("sw").onclick = () => toggle(); start(); };
    setTimeout(() => { if (!started) host.remove(); }, 6000);
  }
  decide();
})();
