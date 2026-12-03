// ─── contact.js ─────────────────────────────────────────────────────────────
// Floating "Contact us" button with a small chat box.
//
// 1. The customer gives their name and email (so you can reply).
// 2. They type a message and press Send.
// 3. It's sent to /api/contact, which emails it to the shop's inbox with
//    Reply-To set to the customer, so pressing Reply answers them directly.
//    It's also logged in the "Messages" tab of the reviews Google Sheet.

(function () {
  var CONTACT_EMAIL = (typeof MAHF_CONTACT_EMAIL !== 'undefined' && MAHF_CONTACT_EMAIL) || 'bestpathonly@gmail.com';
  var QUICK = ["Where's my order?", 'A question about a product', 'Custom or bulk order'];
  var SAVE_KEY = 'mahf_contact';
  var EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[A-Za-z]{2,}$/;

  var css = '' +
    '.mc-btn{position:fixed;right:18px;bottom:18px;z-index:150;display:flex;align-items:center;gap:8px;background:#CD7250;color:#fff;border:none;border-radius:50px;padding:12px 18px;font:900 14px Nunito,sans-serif;box-shadow:0 6px 18px rgba(94,70,64,.28);cursor:pointer;transition:transform .15s,background .2s}' +
    '.mc-btn:hover{background:#B95E3C;transform:translateY(-2px)}' +
    '.mc-btn svg{flex-shrink:0}' +
    '.mc-panel{position:fixed;right:18px;bottom:78px;z-index:150;width:340px;max-width:calc(100vw - 32px);background:#FFF8F6;border:2px solid #EDC1BB;border-radius:22px;box-shadow:0 14px 40px rgba(94,70,64,.25);display:none;flex-direction:column;overflow:hidden;font-family:Nunito,sans-serif;color:#5E4640}' +
    '.mc-panel.open{display:flex;animation:mcUp .2s ease-out}' +
    '@keyframes mcUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
    '.mc-head{display:flex;align-items:center;gap:10px;background:#CD7250;color:#fff;padding:12px 14px}' +
    '.mc-avatar{width:34px;height:34px;border-radius:50%;background:#EDC1BB;display:flex;align-items:center;justify-content:center;font-size:18px}' +
    '.mc-title{font-weight:900;font-size:14px;line-height:1.2}' +
    '.mc-sub{font-size:11px;opacity:.9}' +
    '.mc-close{margin-left:auto;background:none;border:none;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px}' +
    '.mc-body{padding:14px;display:flex;flex-direction:column;gap:10px;max-height:320px;overflow-y:auto}' +
    '.mc-msg{max-width:85%;padding:10px 13px;border-radius:16px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}' +
    '.mc-bot{background:#fff;border:1.5px solid #F5D9D3;border-bottom-left-radius:4px;align-self:flex-start}' +
    '.mc-me{background:#CD7250;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}' +
    '.mc-err{background:#fdf0ee;border-color:#e891a1}' +
    '.mc-chips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.mc-chip{background:#fff;border:1.5px solid #CD7250;color:#B95E3C;border-radius:50px;padding:6px 11px;font:800 12px Nunito,sans-serif;cursor:pointer}' +
    '.mc-chip:hover{background:#FBEAE6}' +
    '.mc-details{display:flex;flex-direction:column;gap:8px;padding:12px;border-top:1.5px solid #F5D9D3;background:#fff}' +
    '.mc-field{border:1.5px solid #EDC1BB;border-radius:14px;padding:9px 12px;font:600 13px Nunito,sans-serif;color:#5E4640;outline:none;width:100%}' +
    '.mc-field:focus{border-color:#CD7250}' +
    '.mc-go{background:#CD7250;color:#fff;border:none;border-radius:50px;padding:10px;font:900 13px Nunito,sans-serif;cursor:pointer}' +
    '.mc-go:hover{background:#B95E3C}' +
    '.mc-hint{font-size:12px;font-weight:700;color:#B95E3C;min-height:0}' +
    '.mc-form{display:flex;gap:8px;padding:10px 12px;border-top:1.5px solid #F5D9D3;background:#fff;align-items:flex-end}' +
    '.mc-input{flex:1;resize:none;border:1.5px solid #EDC1BB;border-radius:16px;padding:9px 12px;font:600 13px Nunito,sans-serif;color:#5E4640;max-height:90px;outline:none}' +
    '.mc-input:focus{border-color:#CD7250}' +
    '.mc-send{background:#CD7250;color:#fff;border:none;border-radius:50%;width:38px;height:38px;flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.mc-send:disabled{background:#EDC1BB;cursor:default}' +
    '.mc-foot{font-size:11px;color:#9a8580;text-align:center;padding:0 12px 10px;background:#fff}' +
    '.mc-foot a,.mc-foot button{color:#B95E3C;font-weight:800;background:none;border:none;font:inherit;font-weight:800;cursor:pointer;text-decoration:underline;padding:0}' +
    '.mc-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
    '.mc-hidden{display:none!important}' +
    '@media (max-width:480px){.mc-btn{right:12px;bottom:12px;padding:11px 15px}.mc-panel{right:12px;left:12px;width:auto;max-width:none;bottom:70px}}';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function load() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) {} }

  var chatIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20.5l1.5-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>';
  var sendIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';

  function build() {
    if (document.getElementById('mcBtn')) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var me = load();
    var panel = document.createElement('div');
    panel.className = 'mc-panel';
    panel.id = 'mcPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Contact us');
    panel.innerHTML =
      '<div class="mc-head"><div class="mc-avatar">🧕🏽</div>' +
        '<div><div class="mc-title">My Adorable Hijabi Friend</div><div class="mc-sub">We usually reply within a day</div></div>' +
        '<button class="mc-close" type="button" aria-label="Close chat">×</button></div>' +
      '<div class="mc-body" id="mcBody" aria-live="polite"></div>' +
      // Step 1: name + email
      '<form class="mc-details" id="mcDetails" novalidate>' +
        '<input class="mc-field" id="mcName" type="text" maxlength="60" autocomplete="name" placeholder="Your name" aria-label="Your name">' +
        '<input class="mc-field" id="mcEmail" type="email" maxlength="120" autocomplete="email" placeholder="Your email" aria-label="Your email">' +
        '<input class="mc-hp" id="mcWebsite" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<div class="mc-hint" id="mcHint"></div>' +
        '<button class="mc-go" type="submit">Continue</button>' +
      '</form>' +
      // Step 2: message
      '<form class="mc-form mc-hidden" id="mcForm"><textarea class="mc-input" id="mcInput" rows="1" maxlength="2000" placeholder="Type your message…" aria-label="Your message"></textarea>' +
        '<button class="mc-send" id="mcSend" type="submit" aria-label="Send" disabled>' + sendIcon + '</button></form>' +
      '<div class="mc-foot mc-hidden" id="mcFoot"></div>';

    var btn = document.createElement('button');
    btn.className = 'mc-btn';
    btn.id = 'mcBtn';
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'mcPanel');
    btn.innerHTML = chatIcon + '<span>Contact us</span>';

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    var $ = function (id) { return panel.querySelector('#' + id); };
    var body = $('mcBody'), details = $('mcDetails'), form = $('mcForm'), foot = $('mcFoot');
    var nameEl = $('mcName'), emailEl = $('mcEmail'), input = $('mcInput'), send = $('mcSend'), hint = $('mcHint');

    function bot(html, cls) {
      body.insertAdjacentHTML('beforeend', '<div class="mc-msg mc-bot' + (cls ? ' ' + cls : '') + '">' + html + '</div>');
      body.scrollTop = body.scrollHeight;
    }
    function mine(text) {
      body.insertAdjacentHTML('beforeend', '<div class="mc-msg mc-me">' + esc(text) + '</div>');
      body.scrollTop = body.scrollHeight;
    }

    function askDetails() {
      body.innerHTML = '';
      bot("Assalamu alaikum! 👋 We'd love to help.\nFirst, what's your name and email? That's where we'll send our reply.");
      nameEl.value = me.name || '';
      emailEl.value = me.email || '';
      hint.textContent = '';
      details.classList.remove('mc-hidden');
      form.classList.add('mc-hidden');
      foot.classList.add('mc-hidden');
    }

    function askMessage() {
      body.innerHTML = '';
      bot('Thanks, ' + esc(me.name) + '! 😊 What would you like to ask?');
      body.insertAdjacentHTML('beforeend', '<div class="mc-chips">' +
        QUICK.map(function (q) { return '<button class="mc-chip" type="button">' + esc(q) + '</button>'; }).join('') + '</div>');
      body.querySelectorAll('.mc-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          input.value = chip.textContent + ': ';
          autosize();
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        });
      });
      details.classList.add('mc-hidden');
      form.classList.remove('mc-hidden');
      foot.innerHTML = 'We\'ll reply to <strong>' + esc(me.email) + '</strong> · <button type="button" id="mcChange">Change</button>';
      foot.classList.remove('mc-hidden');
      foot.querySelector('#mcChange').addEventListener('click', askDetails);
    }

    function setOpen(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) setTimeout(function () { (form.classList.contains('mc-hidden') ? (nameEl.value ? emailEl : nameEl) : input).focus(); }, 50);
    }
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    panel.querySelector('.mc-close').addEventListener('click', function () { setOpen(false); btn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });

    details.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = nameEl.value.trim(), m = emailEl.value.trim();
      if (!n) { hint.textContent = 'Please tell us your name.'; nameEl.focus(); return; }
      if (!EMAIL_RE.test(m)) { hint.textContent = 'Please enter a valid email so we can reply.'; emailEl.focus(); return; }
      me = { name: n, email: m };
      save(me);
      askMessage();
      input.focus();
    });

    function autosize() {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 90) + 'px';
      send.disabled = !input.value.trim() || form.dataset.busy === '1';
    }
    input.addEventListener('input', autosize);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text || form.dataset.busy === '1') return;

      var chips = body.querySelector('.mc-chips');
      if (chips) chips.remove();
      mine(text);
      input.value = '';
      form.dataset.busy = '1';
      autosize();
      bot('Sending…', 'mc-sending');

      var page = document.title.replace(/\s*—\s*My Adorable Hijabi Friend\s*$/, '');
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: me.name, email: me.email, message: text, page: page, website: $('mcWebsite').value })
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok && d.ok, data: d }; }); })
        .then(function (res) {
          var sending = body.querySelector('.mc-sending');
          if (sending) sending.remove();
          if (res.ok) {
            bot('Thank you! 💕 We\'ve got your message and will reply to ' + esc(me.email) + ', usually within a day.\nIt\'s worth checking your spam folder too. You can send another message any time.');
          } else {
            input.value = text;
            bot(esc(res.data.error || "Sorry, your message couldn't be sent right now.") + '\nYou can also email us at <a href="mailto:' + esc(CONTACT_EMAIL) + '">' + esc(CONTACT_EMAIL) + '</a>.', 'mc-err');
          }
        })
        .catch(function () {
          var sending = body.querySelector('.mc-sending');
          if (sending) sending.remove();
          input.value = text;
          bot('Sorry, your message couldn\'t be sent. Please check your connection and try again, or email <a href="mailto:' + esc(CONTACT_EMAIL) + '">' + esc(CONTACT_EMAIL) + '</a>.', 'mc-err');
        })
        .then(function () { form.dataset.busy = ''; autosize(); });
    });

    if (me.name && me.email && EMAIL_RE.test(me.email)) askMessage(); else askDetails();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
