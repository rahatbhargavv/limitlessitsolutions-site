/* Website assistant: chat panel on every page.
   Mode "qa" (default): answers come from /assets/qa.json, matched in the browser by qa-engine.js. Nothing is sent anywhere.
   Mode "ai": answers come from /api/chat (Claude). Set in site.config.mjs.
   Conversation and open state live in sessionStorage so they survive moving between pages. */
(function () {
  var D = document, W = window, S = W.SITE || {};
  var MODE = S.assistant === 'ai' ? 'ai' : 'qa';
  var KEY = 'tx-assist-v2', MAX_SEND = 40, MAX_LEN = 600;
  var me = D.currentScript || D.querySelector('script[data-qa]');
  var QA_URL = (me && me.getAttribute('data-qa')) || '/assets/qa.json';
  var ENGINE_URL = (me && me.getAttribute('data-engine')) || '/assets/qa-engine.js';
  var state = load() || { open: false, msgs: [], sent: 0, topic: '' };
  var busy = false, engine = null, loading = null;
  var PHONE = S.phone || '';

  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="8.5" cy="9.5" r="1" fill="currentColor"/><circle cx="12" cy="9.5" r="1" fill="currentColor"/><circle cx="15.5" cy="9.5" r="1" fill="currentColor"/></svg>';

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
    '<header class="ask-hd"><div><h2 id="ask-title">Ask Triidenx</h2><p>' +
    (MODE === 'qa' ? 'Instant answers from our website' : 'AI assistant, answers from our website') + '</p></div>' +
    '<button type="button" class="ask-x" aria-label="Close the assistant">&times;</button></header>' +
    '<div class="ask-log" role="log" aria-live="polite" aria-relevant="additions"></div>' +
    '<form class="ask-f"><label class="sr" for="ask-in">Your question</label>' +
    '<textarea id="ask-in" rows="1" maxlength="' + MAX_LEN + '" placeholder="Type your question…"></textarea>' +
    '<button type="submit" class="ask-send" aria-label="Send">&rarr;</button></form>' +
    '<p class="ask-fine">' + (MODE === 'qa' ? 'Answers come from this website. ' : 'AI answers can be wrong. ') +
    'Don\'t share passwords or payment details. <a href="/privacy/">Privacy</a></p>';
  D.body.appendChild(panel);
  var log = panel.querySelector('.ask-log'), form = panel.querySelector('.ask-f'),
      input = panel.querySelector('#ask-in'), sendBtn = panel.querySelector('.ask-send');

  var STARTERS = MODE === 'qa'
    ? [['wifi-deadzone', 'Can you fix Wi-Fi dead zones?'], ['cam-howmany', 'How many cameras do I need?'], ['quote-how', 'How does the free quote work?'], ['area', 'Where do you work?']]
    : [[null, 'Can you fix Wi-Fi dead zones?'], [null, 'How many cameras do I need?'], [null, 'How does the free quote work?'], [null, 'Do you help businesses?']];

  /* ---- safe rendering: text only, with site paths and the phone number turned into links ---- */
  var LINK = /(\/(?:[a-z0-9-]+\/)+(?:#[a-z-]+)?|\/contact\/#quote|\b\d{3}-\d{3}-\d{4}\b|\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
  function inline(parent, text) {
    text = text.replace(/\*\*/g, '');
    var last = 0, m;
    LINK.lastIndex = 0;
    while ((m = LINK.exec(text))) {
      if (m.index > last) parent.appendChild(D.createTextNode(text.slice(last, m.index)));
      var a = el('a', null, m[0]), v = m[0];
      a.href = /@/.test(v) ? 'mailto:' + v : /^\d/.test(v) ? 'tel:' + v.replace(/\D/g, '') : v;
      parent.appendChild(a); last = m.index + v.length;
    }
    if (last < text.length) parent.appendChild(D.createTextNode(text.slice(last)));
  }
  function render(box, text) {
    box.textContent = '';
    var list = null;
    text.split(/\n/).forEach(function (line) {
      var b = line.match(/^\s*(?:[-*•])\s+(.*)$/);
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
  function chipRow(items) { // items: [[id|null, label]]
    var row = el('div', 'ask-sug'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Suggested questions');
    items.forEach(function (it) {
      var b = el('button', 'ask-chip', it[1]); b.type = 'button';
      b.addEventListener('click', function () { if (!busy) { clearChips(); it[0] && MODE === 'qa' ? pick(it[0], it[1]) : ask(it[1]); } });
      row.appendChild(b);
    });
    log.appendChild(row); log.scrollTop = log.scrollHeight;
  }
  function clearChips() { [].slice.call(log.querySelectorAll('.ask-sug')).forEach(function (r) { r.remove(); }); }
  function welcome() {
    bubble('assistant', 'Hi! Ask me about Wi-Fi and networks, cabling, security cameras, computer help or business IT. For prices and dates, we send a free written quote: /contact/#quote');
  }
  function redraw() {
    log.textContent = ''; welcome();
    state.msgs.forEach(function (m) { bubble(m.role, m.content); });
    var last = state.msgs[state.msgs.length - 1];
    if (!state.msgs.length) chipRow(STARTERS);
    else if (last && last.chips && last.chips.length) chipRow(last.chips);
  }

  /* ---- open / close ---- */
  var lastFocus = null;
  function setOpen(open, focus) {
    state.open = open; save();
    panel.hidden = !open;
    D.documentElement.classList.toggle('ask-open', open);
    [pill, mbtn].forEach(function (b) { if (b) b.setAttribute('aria-expanded', String(open)); });
    if (open) {
      if (MODE === 'qa') prepare();
      lastFocus = D.activeElement; if (focus !== false) setTimeout(function () { input.focus(); }, 30); log.scrollTop = log.scrollHeight;
    } else if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  pill.addEventListener('click', function () { setOpen(panel.hidden); });
  if (mbtn) mbtn.addEventListener('click', function () { setOpen(panel.hidden); });
  panel.querySelector('.ask-x').addEventListener('click', function () { setOpen(false); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
  });
  input.addEventListener('input', function () { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; });
  form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });

  function lock(on) { busy = on; sendBtn.disabled = on; input.disabled = on; if (!on) input.focus(); }
  function typing() { var b = bubble('assistant', ''); b.classList.add('typing'); b.innerHTML = '<span class="dots" aria-label="Typing"><i></i><i></i><i></i></span>'; return b; }
  function limitReached() {
    bubble('assistant', 'That is the limit for this chat. For anything else, request a free quote at /contact/#quote or call ' + (PHONE || 'us') + '.');
    return true;
  }

  /* ---- Q&A mode: load the engine and answers the first time the chat opens ---- */
  function prepare() {
    if (loading) return loading;
    loading = new Promise(function (resolve, reject) {
      var s = D.createElement('script'); s.src = ENGINE_URL; s.async = true;
      s.onload = resolve; s.onerror = function () { reject(new Error('engine')); };
      D.head.appendChild(s);
    }).then(function () { return fetch(QA_URL).then(function (r) { if (!r.ok) throw new Error('data'); return r.json(); }); })
      .then(function (data) { engine = W.TXQA.create(data); return engine; });
    loading.catch(function () { loading = null; });
    return loading;
  }
  function label(e) { return e.q; }
  function reply(text, chips, topic) {
    var m = { role: 'assistant', content: text, chips: chips || [] };
    state.msgs.push(m); if (topic) state.topic = topic; save();
    return m;
  }
  function show(box, m) {
    box.classList.remove('typing'); render(box, m.content);
    if (m.chips.length) chipRow(m.chips);
    log.scrollTop = log.scrollHeight; lock(false);
  }
  function entryText(e) {
    var t = e.a;
    if (e.l && t.indexOf(e.l) < 0) t += '\nMore: ' + e.l;
    return t;
  }
  function chipsFor(ids) {
    return (ids || []).map(function (id) { var x = engine.byId[id]; return x ? [id, label(x)] : null; }).filter(Boolean).slice(0, 3);
  }
  function pick(id, text) { // a follow-up chip was tapped: show that exact answer
    if (state.sent >= MAX_SEND) return limitReached();
    state.msgs.push({ role: 'user', content: text }); state.sent++; save();
    bubble('user', text);
    var box = typing(); lock(true);
    prepare().then(function () {
      var e = engine.byId[id];
      setTimeout(function () { show(box, reply(entryText(e), chipsFor(e.c), e.t !== 'general' ? e.t : '')); }, 280);
    }).catch(function () { fail(box); });
  }
  function answerQA(q, box) {
    prepare().then(function () {
      var r = engine.ask(q, { topic: state.topic }), m;
      if (r.type === 'answer') m = reply(entryText(r.entry), chipsFor(r.entry.c.length ? r.entry.c : r.alts.map(function (x) { return x.id; })), r.entry.t !== 'general' ? r.entry.t : '');
      else if (r.type === 'suggest') m = reply('I think you are asking about one of these. Pick the closest:', r.alts.map(function (x) { return [x.id, label(x)]; }));
      else m = reply('Sorry, I don\'t have an answer for that here. We can help directly: request a free quote at /contact/#quote or call ' + PHONE + '.',
        (r.alts.length ? r.alts.map(function (x) { return [x.id, label(x)]; }) : []).concat(chipsFor(['services', 'human'])).slice(0, 3));
      setTimeout(function () { show(box, m); }, 280);
    }).catch(function () { fail(box); });
  }
  function fail(box, text) {
    box.classList.remove('typing'); box.classList.add('err');
    render(box, text || 'The assistant could not load. Please call ' + PHONE + ' or request a free quote at /contact/#quote.');
    state.msgs.pop(); save(); lock(false);
  }

  /* ---- AI mode: stream from /api/chat ---- */
  function answerAI(box) {
    var text = '';
    fetch('/api/chat', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: state.msgs.slice(-12).map(function (m) { return { role: m.role, content: m.content }; }) })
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
            var ev; try { ev = JSON.parse(p.replace(/^data: ?/, '')); } catch (e) { return; }
            if (ev.t) { text += ev.t; box.classList.remove('typing'); render(box, text); log.scrollTop = log.scrollHeight; }
            if (ev.error) throw new Error(ev.error);
          });
          return pump();
        });
      }
      return pump();
    }).then(function () {
      show(box, reply(text || 'Sorry, I could not answer that. Please request a free quote at /contact/#quote or call ' + PHONE + '.'));
    }).catch(function (err) {
      var msg = err && err.message && err.message !== 'unavailable' && err.message !== 'Failed to fetch'
        ? err.message : 'The assistant is unavailable right now. Please call ' + PHONE + ' or request a free quote at /contact/#quote.';
      fail(box, (text ? text + '\n\n' : '') + msg);
    });
  }

  function ask(q) {
    q = (q || '').trim().slice(0, MAX_LEN);
    if (!q || busy) return;
    if (state.sent >= MAX_SEND) return limitReached();
    clearChips();
    input.value = ''; input.style.height = 'auto';
    state.msgs.push({ role: 'user', content: q }); state.sent++; save();
    bubble('user', q);
    var box = typing(); lock(true);
    if (MODE === 'qa') answerQA(q, box); else answerAI(box);
  }

  redraw();
  if (state.open) setOpen(true, false);
})();
