// "Ask about my work": chat assistant. Hidden unless an endpoint is configured.
// Entry points: floating button, the inline ask bar (#ask-inline), chips with data-ask="question",
// and links with data-ask-open.
(function () {
  var tag = document.currentScript;
  var ENDPOINT = tag && tag.getAttribute("data-endpoint");
  if (!ENDPOINT) return;
  document.documentElement.classList.add("has-ask");

  var history = [];
  var css = document.createElement("style");
  css.textContent = [
    ".ask-btn{position:fixed;right:20px;bottom:20px;z-index:60;font:inherit;font-size:.92rem;font-weight:700;padding:10px 18px;border-radius:999px;border:0;background:var(--link);color:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(23,114,208,.35)}",
    ".ask-btn:hover{filter:brightness(1.08)}",
    ".ask-panel{position:fixed;right:20px;bottom:76px;z-index:60;width:min(380px,calc(100vw - 32px));height:min(500px,calc(100vh - 140px));display:none;flex-direction:column;background:var(--bg);border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.16);overflow:hidden}",
    ".ask-panel.open{display:flex}",
    ".ask-head{padding:11px 14px;border-bottom:1px solid var(--line);font-weight:700;font-size:.95rem;display:flex;justify-content:space-between;align-items:center}",
    ".ask-head small{display:block;font-weight:400;color:var(--muted);font-size:.75rem}",
    ".ask-head button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:1.2rem}",
    ".ask-log{flex:1;overflow-y:auto;padding:12px 14px;font-size:.9rem;display:flex;flex-direction:column;gap:8px}",
    ".ask-msg{max-width:88%;padding:8px 11px;border-radius:10px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}",
    ".ask-msg.user{align-self:flex-end;background:var(--link);color:#fff}",
    ".ask-msg.bot{align-self:flex-start;background:var(--soft)}",
    ".ask-msg.bot a{word-break:break-all}",
    ".ask-form{display:flex;border-top:1px solid var(--line)}",
    ".ask-form input{flex:1;border:0;padding:12px 14px;font:inherit;font-size:.9rem;background:var(--bg);color:var(--text);outline:none}",
    ".ask-form button{border:0;background:none;color:var(--link);font:inherit;font-weight:700;padding:0 14px;cursor:pointer}",
    ".ask-note{font-size:.72rem;color:var(--muted);padding:0 14px 8px}",
    "@media (max-width:560px){.ask-panel{right:16px;left:16px;width:auto;bottom:72px}.ask-btn{right:16px;bottom:16px}}"
  ].join("");
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.className = "ask-btn"; btn.textContent = window.innerWidth < 560 ? "Ask AI" : "Ask AI about my work";
  var panel = document.createElement("div");
  panel.className = "ask-panel";
  panel.innerHTML =
    '<div class="ask-head"><span>Ask about my work<small>AI assistant · answers from this website</small></span><button aria-label="Close">×</button></div>' +
    '<div class="ask-log"></div>' +
    '<div class="ask-note">Answers come from this site only and can contain mistakes.</div>' +
    '<form class="ask-form"><input maxlength="600" placeholder="Type a question…" aria-label="Your question"><button>Send</button></form>';
  document.body.appendChild(btn); document.body.appendChild(panel);

  var log = panel.querySelector(".ask-log"), form = panel.querySelector("form"), input = form.querySelector("input");

  // Turn plain-text URLs in answers into clickable links (built with DOM, no HTML injection).
  function render(el, text) {
    el.textContent = "";
    var parts = String(text).split(/(https?:\/\/[^\s)]+)/g);
    parts.forEach(function (p) {
      if (/^https?:\/\//.test(p)) {
        var a = document.createElement("a"); a.href = p.replace(/[.,;]+$/, ""); a.textContent = p; a.target = "_blank"; a.rel = "noopener"; el.appendChild(a);
      } else el.appendChild(document.createTextNode(p));
    });
  }
  function add(role, text) {
    var d = document.createElement("div"); d.className = "ask-msg " + role; render(d, text);
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function open() { panel.classList.add("open"); }
  function send(q) {
    q = (q || "").trim(); if (!q) return;
    open(); add("user", q); history.push({ role: "user", content: q });
    var wait = add("bot", "Thinking…");
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-6) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { var a = d.reply || "Sorry, I couldn't answer that."; render(wait, a); history.push({ role: "assistant", content: a }); log.scrollTop = log.scrollHeight; })
      .catch(function () { render(wait, "Sorry, the assistant is unavailable right now. Please email girisachin348@gmail.com."); });
  }
  window.askAgent = send;

  add("bot", "Hi! Ask me about Sachin's research, projects, awards or how to get in touch.");
  btn.onclick = function () { panel.classList.toggle("open"); if (panel.classList.contains("open")) input.focus(); };
  panel.querySelector(".ask-head button").onclick = function () { panel.classList.remove("open"); };
  form.onsubmit = function (e) { e.preventDefault(); var q = input.value; input.value = ""; send(q); };

  // Inline ask bar + suggestion chips + nav links
  var inline = document.getElementById("ask-inline");
  if (inline) inline.onsubmit = function (e) { e.preventDefault(); var i = inline.querySelector("input"); var q = i.value; i.value = ""; send(q); };
  document.querySelectorAll("[data-ask]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); send(b.getAttribute("data-ask")); }; });
  document.querySelectorAll("[data-ask-open]").forEach(function (b) { b.onclick = function (e) { e.preventDefault(); open(); input.focus(); }; });
})();
