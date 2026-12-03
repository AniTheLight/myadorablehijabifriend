// ─── contact.js ─────────────────────────────────────────────────────────────
// Floating "Contact us" button with a small chat box.
//
// The customer types a message, presses Send, and WhatsApp opens (app on
// phones, WhatsApp Web on computers) with the message ready to send to you.
// It arrives in your WhatsApp like any normal chat.
//
// ▶ Your WhatsApp number goes here: country code + number, digits only.
//   UK example: 07123 456789  →  '447123456789'
//   Leave it empty ('') and Send opens an email to CONTACT_EMAIL instead.
var MAHF_WHATSAPP_NUMBER = '';

(function () {
  var CONTACT_EMAIL = (typeof MAHF_CONTACT_EMAIL !== 'undefined' && MAHF_CONTACT_EMAIL) || 'bestpathonly@gmail.com';
  var QUICK = ["Where's my order?", 'A question about a product', 'Custom or bulk order'];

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
    '.mc-body{padding:14px;display:flex;flex-direction:column;gap:10px;max-height:300px;overflow-y:auto}' +
    '.mc-msg{max-width:85%;padding:10px 13px;border-radius:16px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-wrap:break-word}' +
    '.mc-bot{background:#fff;border:1.5px solid #F5D9D3;border-bottom-left-radius:4px;align-self:flex-start}' +
    '.mc-me{background:#CD7250;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}' +
    '.mc-chips{display:flex;flex-wrap:wrap;gap:6px}' +
    '.mc-chip{background:#fff;border:1.5px solid #CD7250;color:#B95E3C;border-radius:50px;padding:6px 11px;font:800 12px Nunito,sans-serif;cursor:pointer}' +
    '.mc-chip:hover{background:#FBEAE6}' +
    '.mc-form{display:flex;gap:8px;padding:10px 12px;border-top:1.5px solid #F5D9D3;background:#fff;align-items:flex-end}' +
    '.mc-input{flex:1;resize:none;border:1.5px solid #EDC1BB;border-radius:16px;padding:9px 12px;font:600 13px Nunito,sans-serif;color:#5E4640;max-height:90px;outline:none}' +
    '.mc-input:focus{border-color:#CD7250}' +
    '.mc-send{background:#CD7250;color:#fff;border:none;border-radius:50%;width:38px;height:38px;flex-shrink:0;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.mc-send:disabled{background:#EDC1BB;cursor:default}' +
    '.mc-foot{font-size:11px;color:#9a8580;text-align:center;padding:0 12px 10px;background:#fff}' +
    '.mc-foot a{color:#B95E3C;font-weight:800}' +
    '@media (max-width:480px){.mc-btn{right:12px;bottom:12px;padding:11px 15px}.mc-panel{right:12px;left:12px;width:auto;max-width:none;bottom:70px}}';

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var chatIcon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20.5l1.5-4.6A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>';
  var sendIcon = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>';

  function usesWhatsApp() { return /^\d{8,15}$/.test(MAHF_WHATSAPP_NUMBER); }

  function build() {
    if (document.getElementById('mcBtn')) return;
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var wa = usesWhatsApp();
    var panel = document.createElement('div');
    panel.className = 'mc-panel';
    panel.id = 'mcPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Contact us');
    panel.innerHTML =
      '<div class="mc-head"><div class="mc-avatar">🧕🏽</div>' +
        '<div><div class="mc-title">My Adorable Hijabi Friend</div><div class="mc-sub">We usually reply within a day</div></div>' +
        '<button class="mc-close" type="button" aria-label="Close chat">×</button></div>' +
      '<div class="mc-body" id="mcBody">' +
        '<div class="mc-msg mc-bot">Assalamu alaikum! 👋 How can we help today?</div>' +
        '<div class="mc-chips">' + QUICK.map(function (q) { return '<button class="mc-chip" type="button">' + esc(q) + '</button>'; }).join('') + '</div>' +
      '</div>' +
      '<form class="mc-form" id="mcForm"><textarea class="mc-input" id="mcInput" rows="1" maxlength="1000" placeholder="Type your message…" aria-label="Your message"></textarea>' +
        '<button class="mc-send" id="mcSend" type="submit" aria-label="Send" disabled>' + sendIcon + '</button></form>' +
      '<div class="mc-foot">' + (wa ? 'Send opens WhatsApp with your message ready to go.' : 'Send opens your email with your message ready to go.') +
        (wa ? ' Prefer email? <a href="mailto:' + esc(CONTACT_EMAIL) + '">' + esc(CONTACT_EMAIL) + '</a>' : '') + '</div>';

    var btn = document.createElement('button');
    btn.className = 'mc-btn';
    btn.id = 'mcBtn';
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'mcPanel');
    btn.innerHTML = chatIcon + '<span>Contact us</span>';

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    var input = panel.querySelector('#mcInput');
    var send = panel.querySelector('#mcSend');
    var body = panel.querySelector('#mcBody');

    function setOpen(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) setTimeout(function () { input.focus(); }, 50);
    }
    btn.addEventListener('click', function () { setOpen(!panel.classList.contains('open')); });
    panel.querySelector('.mc-close').addEventListener('click', function () { setOpen(false); btn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false); });

    function autosize() {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 90) + 'px';
      send.disabled = !input.value.trim();
    }
    input.addEventListener('input', autosize);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); panel.querySelector('#mcForm').requestSubmit(); }
    });

    panel.querySelectorAll('.mc-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        input.value = chip.textContent + (chip.textContent === "Where's my order?" ? ' My name/email is: ' : ': ');
        autosize();
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      });
    });

    panel.querySelector('#mcForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var text = input.value.trim();
      if (!text) return;

      var page = document.title.replace(/\s*—\s*My Adorable Hijabi Friend\s*$/, '');
      var full = text + '\n\n(Sent from the website' + (page && page !== 'My Adorable Hijabi Friend' ? ': ' + page : '') + ')';
      var url = usesWhatsApp()
        ? 'https://wa.me/' + MAHF_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(full)
        : 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Message from the website') + '&body=' + encodeURIComponent(full);

      var chips = body.querySelector('.mc-chips');
      if (chips) chips.remove();
      body.insertAdjacentHTML('beforeend',
        '<div class="mc-msg mc-me">' + esc(text) + '</div>' +
        '<div class="mc-msg mc-bot">' + (usesWhatsApp()
          ? 'Thank you! 💕 WhatsApp is opening with your message. Just tap send there and it will come straight to us.'
          : 'Thank you! 💕 Your email app is opening with your message. Just press send there and it will come straight to us.') +
        '</div>');
      body.scrollTop = body.scrollHeight;
      input.value = '';
      autosize();

      if (usesWhatsApp()) window.open(url, '_blank', 'noopener');
      else window.location.href = url;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
