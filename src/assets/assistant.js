/* Website assistant: chat panel that talks to /api/chat (Claude, answers from the site's own content).
   Conversation and open state live in sessionStorage so they survive moving between pages. */
(function () {
  var D = document, W = window, S = W.SITE || {};
  var KEY = 'tx-assist-v1', MAX_SEND = 30, MAX_LEN = 600;
  var state = load() || { open: false, msgs: [], sent: 0 };
  var busy = false;

  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8.5" cy="9.5" r="1" fill="currentColor"/><circle cx="12" cy="9.5" r="1" fill="currentColor"/><circle cx="15.5" cy="9.5" r="1" fill="currentColor"/></svg>';
  var tel = S.phoneTel ? 'tel:' + S.phoneTel : null;

  /* ---- launchers: floating pill on desktop, a button in the phone bar on mobile ---- */
  var pill = el('button', 'ask-pill'); pill.type = 'button';
  pill.innerHTML = ICON + '<span>Ask a question</span>';
  pill.setAttribute('aria-controls', 'ask-panel'); pill.setAttribute('aria-expanded', 'false');
  D.body.appendChild(pill);
  var mbar = D.querySelector('.mbar'), mbtn = null;
  if (mbar) {
    mbtn = el('button', 'btn alt ask-mbtn'); mbtn.type = 'button';
    mbtn.innerHTML = ICON + '<span>Ask</span>';
    mbtn.setAttribute('aria-controls', 'ask-panel'); mbtn.setAttribute('aria-expanded', 'false');
    mbar.insertBefore(mbtn, mbar.firstChild); mbar.classList.add('has-ask');
  }

  /* ---- panel ---- */
  var panel = el('section', 'ask'); panel.id = 'ask-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'ask-title');
  panel.innerHTML =
    '<header class="ask-hd"><div><h2 id="ask-title">Ask Triidenx</h2><p>AI assistant, answers from our website</p></div>' +
    '<button type="button" class="ask-x" aria-label="Close the assistant">&times;</button></header>' +
    '<div class="ask-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
    '<div class="ask-sug" role="group" aria-label="Suggested questions"></div>' +
    '<form class="ask-f"><label class="sr" for="ask-in">Your question</label>' +
    '<textarea id="ask-in" rows="1" maxlength="' + MAX_LEN + '" placeholder="Type your question…"></textarea>' +
    '<button type="submit" class="ask-send" aria-label="Send">&rarr;</button></form>' +
    '<p class="ask-fine">AI answers can be wrong. Don\'t share passwords or payment details. <a href="/privacy/">Privacy</a></p>';
  D.body.appendChild(panel);
  var log = panel.querySelector('.ask-log'), sug = panel.querySelector('.ask-sug'),
      form = panel.querySelector('.ask-f'), input = panel.querySelector('#ask-in'),
      sendBtn = panel.querySelector('.ask-send');

  ['Can you fix Wi-Fi dead zones?', 'How many cameras do I need?', 'How does the free quote work?', 'Do you help businesses?']
    .forEach(function (q) {
      var b = el('button', 'ask-chip', q); b.type = 'button';
      b.addEventListener('click', function () { ask(q); });
      sug.appendChild(b);
    });

  /* ---- safe rendering: text only, with site paths and the phone number turned into links ---- */
  var LINK = /(\/(?:[a-z0-9-]+\/)+(?:#[a-z-]+)?|\/contact\/#quote|\b\d{3}-\d{3}-\d{4}\b)/g;
  function inline(parent, text) {
    text = text.replace(/\*\*/g, '');
    var last = 0, m;
    LINK.lastIndex = 0;
    while ((m = LINK.exec(text))) {
      if (m.index > last) parent.appendChild(D.createTextNode(text.slice(last, m.index)));
      var a = el('a', null, m[0]);
      a.href = /^\d/.test(m[0]) ? 'tel:' + m[0].replace(/\D/g, '') : m[0];
      parent.appendChild(a); last = m.index + m[0].length;
    }
    if (last < text.length) parent.appendChild(D.createTextNode(text.slice(last)));
  }
  function render(box, text) {
    box.textContent = '';
    var list = null;
    text.split(/\n/).forEach(function (line) {
      var b = line.match(/^\s*(?:[-*•]|\d+\.)\s+(.*)$/);
      if (b) { if (!list) { list = el('ul'); box.appendChild(list); } var li = el('li'); inline(li, b[1]); list.appendChild(li); return; }
      list = null;
      if (line.trim()) { var p = el('p'); inline(p, line); box.appendChild(p); }
    });
  }
  function bubble(role, text) {
    var b = el('div', 'ask-m ' + (role === 'user' ? 'me' : 'bot'));
    if (role === 'user') b.textContent = text; else render(b, text);
    log.appendChild(b); log.scrollTop = log.scrollHeight;
    return b;
  }
  function welcome() {
    bubble('assistant', 'Hi! Ask me about Wi-Fi and networks, security cameras, computer help or business IT. For prices and dates, we send a free written quote: /contact/#quote');
  }
  function redraw() {
    log.textContent = ''; welcome();
    state.msgs.forEach(function (m) { bubble(m.role, m.content); });
    sug.hidden = state.msgs.length > 0;
  }

  /* ---- open / close ---- */
  var lastFocus = null;
  function setOpen(open, focus) {
    state.open = open; save();
    panel.hidden = !open;
    D.documentElement.classList.toggle('ask-open', open);
    [pill, mbtn].forEach(function (b) { if (b) b.setAttribute('aria-expanded', String(open)); });
    if (open) { lastFocus = D.activeElement; if (focus !== false) setTimeout(function () { input.focus(); }, 30); log.scrollTop = log.scrollHeight; }
    else if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  pill.addEventListener('click', function () { setOpen(panel.hidden); });
  if (mbtn) mbtn.addEventListener('click', function () { setOpen(panel.hidden); });
  panel.querySelector('.ask-x').addEventListener('click', function () { setOpen(false); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });

  /* ---- sending ---- */
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
  });
  input.addEventListener('input', function () { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });

  function finish(box, text, failed) {
    render(box, text);
    // A failed turn is shown but not kept, so the next question starts from a clean conversation.
    if (failed) state.msgs.pop(); else state.msgs.push({ role: 'assistant', content: text });
    save();
    busy = false; sendBtn.disabled = false; input.disabled = false; input.focus();
  }
  function ask(q) {
    q = (q || '').trim().slice(0, MAX_LEN);
    if (!q || busy) return;
    if (state.sent >= MAX_SEND) {
      bubble('assistant', 'That is the limit for this chat. For anything else, request a free quote at /contact/#quote or call ' + (S.phone || 'us') + '.');
      return;
    }
    busy = true; sendBtn.disabled = true; input.disabled = true;
    input.value = ''; input.style.height = 'auto'; sug.hidden = true;
    state.msgs.push({ role: 'user', content: q }); state.sent++; save();
    bubble('user', q);
    var box = bubble('assistant', ''); box.classList.add('typing');
    box.innerHTML = '<span class="dots" aria-label="Thinking"><i></i><i></i><i></i></span>';
    var text = '';
    fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: state.msgs.slice(-12) })
    }).then(function (res) {
      var ct = res.headers.get('Content-Type') || '';
      if (!res.ok || ct.indexOf('text/event-stream') < 0 || !res.body) {
        return res.json().catch(function () { return {}; }).then(function (j) { throw new Error(j.error || 'unavailable'); });
      }
      var reader = res.body.getReader(), dec = new TextDecoder(), buf = '';
      function pump() {
        return reader.read().then(function (r) {
          if (r.done) return;
          buf += dec.decode(r.value, { stream: true });
          var parts = buf.split('\n\n'); buf = parts.pop();
          parts.forEach(function (p) {
            var line = p.replace(/^data: ?/, '');
            var ev; try { ev = JSON.parse(line); } catch (e) { return; }
            if (ev.t) { text += ev.t; box.classList.remove('typing'); render(box, text); log.scrollTop = log.scrollHeight; }
            if (ev.error) throw new Error(ev.error);
          });
          return pump();
        });
      }
      return pump();
    }).then(function () {
      box.classList.remove('typing');
      finish(box, text || 'Sorry, I could not answer that. Please request a free quote at /contact/#quote or call ' + (S.phone || 'us') + '.');
    }).catch(function (err) {
      box.classList.remove('typing');
      var msg = err && err.message && err.message !== 'unavailable' && err.message !== 'Failed to fetch'
        ? err.message : 'The assistant is unavailable right now. Please call ' + (S.phone || 'us') + ' or request a free quote at /contact/#quote.';
      box.classList.add('err');
      finish(box, (text ? text + '\n\n' : '') + msg, true);
    });
  }

  redraw();
  if (state.open) setOpen(true, false);
})();
