/* Portfolio assistant: a small, fully custom retrieval-augmented chatbot.
   Pipeline: question -> normalize + tokenize (English, Urdu, Roman Urdu) -> BM25 search over
   the knowledge base in chatbot-kb.js -> answer composed from the best passages -> sources shown.
   Runs entirely in the browser (no server, no API key), so it works on GitHub Pages. */
(function () {
  "use strict";
  var BASE = /\/(projects|articles)\/[^/]*$/.test(location.pathname) ? "../" : "";
  var KB = window.HS_KB || [];
  if (!KB.length) return;

  /* ---------- text strings (UI) ---------- */
  var UI = {
    en: {
      title: "Hamza's Assistant", sub: "Answers come from this portfolio",
      ph: "Ask about Hamza…", send: "Send message", open: "Open chat assistant", close: "Close chat",
      tip: "Ask me anything",
      hello: "Hi! I'm Hamza's portfolio assistant. Ask me about his projects, skills, education or how to contact him.",
      chips: ["What projects has Hamza built?", "What are his skills?", "How can I contact him?", "How does this chatbot work?"],
      note: "Answers are retrieved from this portfolio's content.",
      src: "Sources:", thanks: "You're welcome! Is there anything else you'd like to know?",
      miss: "I couldn't find that in Hamza's portfolio. You can ask about his projects, skills, education or how to contact him.",
      sections: { home: "Home", about: "About", portfolio: "Portfolio", contact: "Contact" }
    },
    ur: {
      title: "حمزہ کا اسسٹنٹ", sub: "جوابات اسی پورٹ فولیو سے",
      ph: "حمزہ کے بارے میں پوچھیں…", send: "پیغام بھیجیں", open: "چیٹ اسسٹنٹ کھولیں", close: "چیٹ بند کریں",
      tip: "مجھ سے پوچھیں",
      hello: "السلام علیکم! میں حمزہ کے پورٹ فولیو کا اسسٹنٹ ہوں۔ آپ ان کے پروجیکٹس، مہارتوں، تعلیم یا رابطے کے بارے میں پوچھ سکتے ہیں۔",
      chips: ["حمزہ نے کون سے پروجیکٹس بنائے ہیں؟", "ان کی مہارتیں کیا ہیں؟", "ان سے رابطہ کیسے کریں؟", "یہ چیٹ بوٹ کیسے کام کرتا ہے؟"],
      note: "جوابات اس پورٹ فولیو کے مواد سے لیے جاتے ہیں۔",
      src: "ماخذ:", thanks: "خوش آمدید! کیا آپ کچھ اور جاننا چاہیں گے؟",
      miss: "یہ بات مجھے حمزہ کے پورٹ فولیو میں نہیں ملی۔ آپ ان کے پروجیکٹس، مہارتوں، تعلیم یا رابطے کے بارے میں پوچھ سکتے ہیں۔",
      sections: { home: "ہوم", about: "تعارف", portfolio: "پورٹ فولیو", contact: "رابطہ" }
    }
  };

  /* ---------- retrieval ---------- */
  var STOP = new Set(("a an the is are was were be been to of in on for and or with about me my you your his he him her she it its this that these those what which who whom how do does did can could would should tell please give show i am at as by from has have had if so then than there their them they we us our any some more also very hamza sajid muhammad " +
    "ki ka ke ko se me mein par pe hai hain ho hy hein kya kia kon kaun kaise kese kahan kahaan tha thi the ek aur bhi nahi nhi to toh mujhe muje hamen batao bataye bataiye btao batain bataein btayen " +
    "کیا ہے ہیں کا کی کے کو سے میں پر اور یہ وہ ایک بھی نہیں کون کیسے کہاں مجھے بتائیں بتاؤ بتائیے ہو تھا تھی تھے کر کرتے کرتا کرتی اس ان کس کب کیوں سکتا سکتے سکتی ہوں گا گی گے").split(/\s+/));
  var GREET = new Set(["hi", "hello", "hey", "salam", "salaam", "assalam", "assalamualaikum", "aoa", "سلام", "السلام", "ہیلو", "ہائے", "علیکم"]);
  var THANKS = new Set(["thanks", "thank", "thankyou", "shukriya", "shukria", "شکریہ", "مہربانی"]);

  function normalize(s) {
    return String(s).toLowerCase().normalize("NFKC")
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[ۃةھۂ]/g, "ہ").replace(/ے/g, "ی")
      .replace(/[أإآٱ]/g, "ا");
  }
  function rawTokens(s) { return normalize(s).match(/[\p{L}\p{N}]+/gu) || []; }
  function stem(t) { return /^[a-z]+$/.test(t) && t.length > 3 && t.charAt(t.length - 1) === "s" && t.slice(-2) !== "ss" ? t.slice(0, -1) : t; }
  function tokens(s) {
    var out = [], raw = rawTokens(s);
    for (var i = 0; i < raw.length; i++) {
      var t = raw[i];
      if (STOP.has(t) || (t.length < 2 && !/\d/.test(t))) continue;
      out.push(stem(t));
    }
    return out;
  }

  var docs = KB.map(function (c) {
    var text = [c.title.en, c.title.ur, c.title.en, c.title.ur, c.kw, c.kw, c.en, c.ur].join(" ");
    var toks = tokens(text), tf = {};
    toks.forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
    return { c: c, tf: tf, len: toks.length };
  });
  var N = docs.length, avgdl = docs.reduce(function (a, d) { return a + d.len; }, 0) / N, df = {};
  docs.forEach(function (d) { Object.keys(d.tf).forEach(function (t) { df[t] = (df[t] || 0) + 1; }); });

  function search(q) {
    var qt = tokens(q), k1 = 1.4, b = 0.7, seen = {}, res = [];
    qt = qt.filter(function (t) { if (seen[t]) return false; seen[t] = 1; return true; });
    docs.forEach(function (d) {
      var s = 0;
      qt.forEach(function (t) {
        var f = d.tf[t]; if (!f) return;
        var idf = Math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5));
        s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / avgdl));
      });
      if (s > 0) res.push({ c: d.c, score: s });
    });
    res.sort(function (a, b2) { return b2.score - a.score; });
    return res;
  }
  var MIN_SCORE = 1.6;

  function respond(q, lang) {
    var raw = rawTokens(q), t = UI[lang];
    if (raw.length && raw.length <= 3 && raw.every(function (w) { return THANKS.has(w) || STOP.has(w); }) && raw.some(function (w) { return THANKS.has(w); }))
      return { text: t.thanks, sources: [] };
    if (raw.length && raw.length <= 3 && GREET.has(raw[0]) && tokens(q).filter(function (w) { return !GREET.has(w); }).length === 0)
      return { text: t.hello, sources: [] };
    var r = search(q);
    if (!r.length || r[0].score < MIN_SCORE) return { text: t.miss, sources: [] };
    var picked = [r[0].c];
    if (r[0].c.group !== "overview" && r[1] && r[1].score >= 0.8 * r[0].score && r[1].score >= MIN_SCORE) picked.push(r[1].c);
    var sources = [], keys = {};
    picked.forEach(function (c) {
      var k = "s:" + c.section;
      if (!keys[k]) { keys[k] = 1; sources.push({ type: "section", section: c.section, label: t.sections[c.section] }); }
      if (c.link) { var k2 = "l:" + c.link.href; if (!keys[k2]) { keys[k2] = 1; sources.push({ type: "link", href: c.link.href, label: c.link[lang] }); } }
    });
    return { text: picked.map(function (c) { return c[lang]; }).join("\n\n"), sources: sources, ids: picked.map(function (c) { return c.id; }) };
  }

  /* ---------- UI ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = { lang: "en", open: false, busy: false, started: false };
  try { var saved = localStorage.getItem("hs-lang"); if (saved === "ur" || saved === "en") state.lang = saved; } catch (e) {}

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/><circle cx="8.5" cy="12" r=".6" fill="currentColor"/><circle cx="12" cy="12" r=".6" fill="currentColor"/><circle cx="15.5" cy="12" r=".6" fill="currentColor"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z"/></svg>'
  };

  var root = document.createElement("div");
  root.className = "hs";
  root.innerHTML =
    '<button class="hs-launcher" type="button" aria-expanded="false" aria-controls="hs-panel">' +
      '<span class="hs-ico hs-ico-chat">' + ICON.chat + '</span><span class="hs-ico hs-ico-close">' + ICON.close + '</span></button>' +
    '<div class="hs-tip" aria-hidden="true"></div>' +
    '<div class="hs-panel" id="hs-panel" role="dialog" aria-label="Chat assistant" aria-hidden="true">' +
      '<div class="hs-head">' +
        '<div class="hs-id"><span class="hs-avatar" aria-hidden="true"><img src="' + BASE + 'img/hamza.jpg" alt="" width="40" height="40" decoding="async"></span><div><div class="hs-title"></div><div class="hs-sub"></div></div></div>' +
        '<div class="hs-actions">' +
          '<div class="hs-lang" role="group" aria-label="Language">' +
            '<button type="button" data-l="en" aria-pressed="false">EN</button><button type="button" data-l="ur" aria-pressed="false" lang="ur">اردو</button></div>' +
          '<button type="button" class="hs-x" aria-label="Close">' + ICON.close + '</button>' +
        '</div></div>' +
      '<div class="hs-msgs" role="log" aria-live="polite"></div>' +
      '<div class="hs-chips"></div>' +
      '<form class="hs-form" autocomplete="off"><input class="hs-input" type="text" dir="auto" maxlength="200" aria-label="Message"><button class="hs-send" type="submit">' + ICON.send + '</button></form>' +
      '<div class="hs-note"></div>' +
    '</div>';
  document.body.appendChild(root);

  var $ = function (s) { return root.querySelector(s); };
  var launcher = $(".hs-launcher"), panel = $(".hs-panel"), msgs = $(".hs-msgs"), chips = $(".hs-chips"),
      form = $(".hs-form"), input = $(".hs-input"), tip = $(".hs-tip");

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function linkify(s) {
    return esc(s).replace(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|(github\.com\/[\w-]+)|(@HamzaSajid-0786)/g, function (m, mail, gh, yt) {
      if (mail) return '<a href="mailto:' + mail + '">' + mail + "</a>";
      if (gh) return '<a href="https://' + gh + '" target="_blank" rel="noopener">' + gh + "</a>";
      return '<a href="https://www.youtube.com/@HamzaSajid-0786" target="_blank" rel="noopener">' + yt + "</a>";
    });
  }
  function scroll() { msgs.scrollTop = msgs.scrollHeight; }
  function hasUrdu(s) { return /[\u0600-\u06FF]/.test(s); }

  function addMsg(role, text, lang) {
    var m = document.createElement("div");
    m.className = "hs-msg hs-" + role;
    var b = document.createElement("div");
    b.className = "hs-bubble" + (lang === "ur" ? " hs-ur" : "");
    if (lang === "ur") b.setAttribute("dir", "rtl"); else if (role === "user") b.setAttribute("dir", "auto");
    if (role === "user") b.textContent = text; else if (text) b.innerHTML = linkify(text);
    m.appendChild(b); msgs.appendChild(m); scroll();
    return { row: m, bubble: b };
  }

  function addSources(row, sources, lang) {
    if (!sources.length) return;
    var d = document.createElement("div");
    d.className = "hs-sources" + (lang === "ur" ? " hs-ur" : "");
    if (lang === "ur") d.setAttribute("dir", "rtl");
    var l = document.createElement("span"); l.textContent = UI[lang].src; d.appendChild(l);
    sources.forEach(function (s) {
      var a = document.createElement(s.type === "link" ? "a" : "button");
      a.className = "hs-chip hs-src"; a.textContent = s.label;
      if (s.type === "link") { a.href = /^(https?:|mailto:)/.test(s.href) ? s.href : BASE + s.href; if (/^https?:/.test(s.href) || /\.pdf$/.test(s.href) || /^projects\//.test(s.href)) a.target = "_blank"; a.rel = "noopener"; }
      else { a.type = "button"; a.addEventListener("click", function () { goTo(s.section); }); }
      d.appendChild(a);
    });
    row.appendChild(d); scroll();
  }

  function goTo(section) {
    var c = document.querySelector('.control[data-id="' + section + '"]');
    if (c) c.click();
    if (window.matchMedia("(max-width: 600px)").matches) setOpen(false);
  }

  function showTyping() {
    var m = document.createElement("div"); m.className = "hs-msg hs-bot hs-typing";
    m.innerHTML = '<div class="hs-bubble"><i></i><i></i><i></i></div>';
    msgs.appendChild(m); scroll(); return m;
  }

  function reply(q) {
    var lang = state.lang;
    if (hasUrdu(q) && lang === "en") { setLang("ur"); lang = "ur"; }
    var res = respond(q, lang);
    state.busy = true;
    var typing = reduce ? null : showTyping();
    setTimeout(function () {
      if (typing) typing.remove();
      var out = addMsg("bot", "", lang), words = res.text.split(/(\s+)/), i = 0;
      if (reduce) { out.bubble.innerHTML = linkify(res.text); finish(); return; }
      var step = Math.max(2, Math.min(14, Math.round(words.length / 40)));
      var delay = Math.max(12, Math.min(28, 1500 / (words.length / step)));
      (function tick() {
        i += step; out.bubble.textContent = words.slice(0, i).join(""); scroll();
        if (i < words.length) setTimeout(tick, delay);
        else { out.bubble.innerHTML = linkify(res.text); finish(); }
      })();
      function finish() { addSources(out.row, res.sources, lang); state.busy = false; scroll(); }
    }, reduce ? 0 : 520);
  }

  function ask(q) {
    q = (q || "").trim();
    if (!q || state.busy) return;
    addMsg("user", q, hasUrdu(q) ? "ur" : "en");
    input.value = "";
    reply(q);
  }

  function renderChips() {
    chips.innerHTML = "";
    var urdu = state.lang === "ur";
    chips.classList.toggle("hs-ur", urdu);
    UI[state.lang].chips.forEach(function (q) {
      var b = document.createElement("button"); b.type = "button"; b.className = "hs-chip hs-q"; b.textContent = q;
      b.addEventListener("click", function () { ask(q); });
      chips.appendChild(b);
    });
  }

  function setLang(l) {
    state.lang = l; var t = UI[l];
    try { localStorage.setItem("hs-lang", l); } catch (e) {}
    root.setAttribute("data-lang", l);
    $(".hs-title").textContent = t.title; $(".hs-sub").textContent = t.sub;
    $(".hs-note").textContent = t.note;
    input.placeholder = t.ph; $(".hs-send").setAttribute("aria-label", t.send);
    $(".hs-x").setAttribute("aria-label", t.close);
    launcher.setAttribute("aria-label", state.open ? t.close : t.open);
    tip.textContent = t.tip; tip.classList.toggle("hs-ur", l === "ur");
    root.querySelectorAll(".hs-lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-l") === l)); });
    var first = msgs.querySelector(".hs-welcome .hs-bubble");
    if (first) { first.textContent = t.hello; first.classList.toggle("hs-ur", l === "ur"); first.setAttribute("dir", l === "ur" ? "rtl" : "ltr"); }
    renderChips();
  }

  function setOpen(v) {
    state.open = v;
    root.classList.toggle("open", v); root.classList.add("hs-used");
    launcher.setAttribute("aria-expanded", String(v));
    launcher.setAttribute("aria-label", v ? UI[state.lang].close : UI[state.lang].open);
    panel.setAttribute("aria-hidden", String(!v));
    if (v) {
      if (!state.started) { state.started = true; var w = addMsg("bot", UI[state.lang].hello, state.lang); w.row.classList.add("hs-welcome"); w.bubble.textContent = UI[state.lang].hello; }
      setTimeout(function () { input.focus({ preventScroll: true }); }, reduce ? 0 : 220);
    } else { launcher.focus({ preventScroll: true }); }
  }

  launcher.addEventListener("click", function () { setOpen(!state.open); });
  $(".hs-x").addEventListener("click", function () { setOpen(false); });
  root.querySelectorAll(".hs-lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-l")); }); });
  form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.open) setOpen(false); });

  setLang(state.lang);
  window.HSChat = { ask: ask, search: search, respond: respond, setLang: setLang, open: function () { setOpen(true); } };
})();