// "Ask about my work": small chat panel. Hidden unless an endpoint is configured.
(function () {
  var tag = document.currentScript;
  var ENDPOINT = tag && tag.getAttribute("data-endpoint");
  if (!ENDPOINT) return;

  var history = [];
  var css = document.createElement("style");
  css.textContent = [
    ".ask-btn{position:fixed;right:20px;bottom:20px;z-index:50;font:inherit;font-size:.92rem;padding:9px 16px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--link);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.08)}",
    ".ask-btn:hover{color:var(--link-hover)}",
    ".ask-panel{position:fixed;right:20px;bottom:72px;z-index:50;width:min(360px,calc(100vw - 40px));height:min(460px,calc(100vh - 120px));display:none;flex-direction:column;background:var(--bg);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.12);overflow:hidden}",
    ".ask-panel.open{display:flex}",
    ".ask-head{padding:10px 14px;border-bottom:1px solid var(--line);font-weight:700;font-size:.95rem;display:flex;justify-content:space-between}",
    ".ask-head button{border:0;background:none;color:var(--muted);cursor:pointer;font-size:1.1rem}",
    ".ask-log{flex:1;overflow-y:auto;padding:12px 14px;font-size:.9rem;display:flex;flex-direction:column;gap:8px}",
    ".ask-msg{max-width:88%;padding:7px 10px;border-radius:8px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}",
    ".ask-msg.user{align-self:flex-end;background:var(--link);color:#fff}",
    ".ask-msg.bot{align-self:flex-start;background:var(--soft)}",
    ".ask-form{display:flex;border-top:1px solid var(--line)}",
    ".ask-form input{flex:1;border:0;padding:11px 14px;font:inherit;font-size:.9rem;background:var(--bg);color:var(--text);outline:none}",
    ".ask-form button{border:0;background:none;color:var(--link);font:inherit;font-weight:700;padding:0 14px;cursor:pointer}",
    ".ask-note{font-size:.72rem;color:var(--muted);padding:0 14px 8px}"
  ].join("");
  document.head.appendChild(css);

  var btn = document.createElement("button");
  btn.className = "ask-btn"; btn.textContent = "Ask about my work";
  var panel = document.createElement("div");
  panel.className = "ask-panel";
  panel.innerHTML =
    '<div class="ask-head"><span>Ask about my work</span><button aria-label="Close">×</button></div>' +
    '<div class="ask-log"></div>' +
    '<div class="ask-note">AI assistant that answers from this website only. It can make mistakes.</div>' +
    '<form class="ask-form"><input maxlength="600" placeholder="e.g. What is PHANTOM?" aria-label="Your question"><button>Send</button></form>';
  document.body.appendChild(btn); document.body.appendChild(panel);

  var log = panel.querySelector(".ask-log"), form = panel.querySelector("form"), input = form.querySelector("input");
  function add(role, text) {
    var d = document.createElement("div"); d.className = "ask-msg " + role; d.textContent = text;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  add("bot", "Hi! Ask me about Sachin's research, projects, awards or how to get in touch.");
  btn.onclick = function () { panel.classList.toggle("open"); if (panel.classList.contains("open")) input.focus(); };
  panel.querySelector(".ask-head button").onclick = function () { panel.classList.remove("open"); };

  form.onsubmit = function (e) {
    e.preventDefault();
    var q = input.value.trim(); if (!q) return;
    input.value = ""; add("user", q); history.push({ role: "user", content: q });
    var wait = add("bot", "…");
    fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: history.slice(-6) }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { var a = d.reply || "Sorry, I couldn't answer that."; wait.textContent = a; history.push({ role: "assistant", content: a }); })
      .catch(function () { wait.textContent = "Sorry, the assistant is unavailable right now. Please email girisachin348@gmail.com."; });
  };
})();
