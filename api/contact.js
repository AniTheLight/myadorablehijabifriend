// ─── api/contact.js ─────────────────────────────────────────────────────────
// Messages from the "Contact us" chat.
//
//   POST /api/contact  { name, email, message, page, website }
//
// The message is passed to the same Google Apps Script as reviews
// (google-apps-script/Reviews.gs). The script emails it to the shop with
// Reply-To set to the customer, and logs it in the sheet's "Messages" tab.
//
// Uses the same environment variables as reviews:
//   REVIEWS_SCRIPT_URL, REVIEWS_SECRET

const { readBody } = require('./_lib/order');

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[A-Za-z]{2,}$/;

// Removes line breaks and control characters from one-line fields
// (stops anything sneaking extra lines into an email header).
function oneLine(value, max) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
}

function validate(body) {
  if (body.website) return 'spam'; // hidden "honeypot" field — real people leave it empty

  const name = oneLine(body.name, 60);
  if (!name) return 'Please tell us your name.';

  const email = oneLine(body.email, 120);
  if (!EMAIL_RE.test(email)) return 'Please enter a valid email address so we can reply.';

  const message = String(body.message || '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
  if (message.length < 2) return 'Please type a message.';
  if (message.length > 2000) return 'Please keep your message under 2000 characters.';

  const page = oneLine(body.page, 100);
  return { type: 'contact', name, email, message, page };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.REVIEWS_SCRIPT_URL || !process.env.REVIEWS_SECRET) {
    return res.status(503).json({ error: 'Messages are not set up yet. Please email us instead.' });
  }

  const result = validate(readBody(req));
  if (result === 'spam') return res.status(200).json({ ok: true }); // pretend success for bots
  if (typeof result === 'string') return res.status(400).json({ error: result });

  try {
    const sheetRes = await fetch(process.env.REVIEWS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' }, // Apps Script reads the raw body
      body: JSON.stringify(Object.assign({ secret: process.env.REVIEWS_SECRET }, result)),
      redirect: 'follow'
    });
    const data = await sheetRes.json().catch(function () { return {}; });
    if (!data.ok) throw new Error('Sheet error: ' + (data.error || sheetRes.status));
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "Sorry, your message couldn't be sent right now. Please try again, or email us." });
  }
};
