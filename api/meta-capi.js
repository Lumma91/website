/* Conversions API for the /contenido landing.
   Sends a Meta Lead with the same event_id the browser pixel used, so
   Events Manager can dedupe the two. Does nothing unless a token is set.

   Vercel environment variables (Production and Preview):
     META_CAPI_ACCESS_TOKEN   required. Events Manager → pixel
                              1023247670057801 → Settings → Conversions API
                              → Generate access token. Never commit it.
     META_CAPI_TEST_EVENT_CODE  optional. While it is set, events show under
                              Test events and are not counted as real leads.
     META_PIXEL_ID            optional. Defaults to 1023247670057801.

   Without META_CAPI_ACCESS_TOKEN the function returns 204 and the pixel
   Lead still fires in the browser. Phone numbers of 10 digits are sent as
   US (+1), which matches the Miami-Dade and Broward audience. */
var crypto = require("crypto");

var DEFAULT_PIXEL = "1023247670057801";

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function normalizeEmail(email) {
  var value = String(email || "").trim().toLowerCase();
  return value.indexOf("@") === -1 ? "" : value;
}

function normalizePhone(phone) {
  var digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) digits = "1" + digits;
  return digits.length >= 8 ? digits : "";
}

function hostAllowed(origin) {
  if (!origin) return true;
  var host;
  try { host = new URL(origin).hostname; } catch (err) { return false; }
  return (
    host === "lummacreative.com" ||
    host.endsWith(".lummacreative.com") ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".vercel.app")
  );
}

function readJson(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch (err) { return {}; }
  }
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(req.body)) {
    try { return JSON.parse(req.body.toString("utf8")); } catch (err) { return {}; }
  }
  return req.body;
}

async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false });
    return;
  }
  if (!hostAllowed(req.headers.origin || "")) {
    res.status(403).json({ ok: false });
    return;
  }

  var token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!token) {
    res.status(204).end();
    return;
  }

  var body = readJson(req);
  var eventId = String(body.event_id || "").slice(0, 80);
  if (!eventId) {
    res.status(400).json({ ok: false });
    return;
  }

  var email = normalizeEmail(body.email);
  var phone = normalizePhone(body.phone);
  var userData = {};
  if (email) userData.em = [sha256(email)];
  if (phone) userData.ph = [sha256(phone)];
  if (body.fbp) userData.fbp = String(body.fbp).slice(0, 200);
  if (body.fbc) userData.fbc = String(body.fbc).slice(0, 200);

  var forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  if (forwarded) userData.client_ip_address = forwarded.slice(0, 64);
  if (req.headers["user-agent"]) userData.client_user_agent = String(req.headers["user-agent"]).slice(0, 512);

  var pixel = process.env.META_PIXEL_ID || DEFAULT_PIXEL;
  var payload = {
    data: [
      {
        event_name: "Lead",
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        action_source: "website",
        event_source_url: String(body.event_source_url || "").slice(0, 500),
        user_data: userData
      }
    ]
  };
  if (process.env.META_CAPI_TEST_EVENT_CODE) {
    payload.test_event_code = process.env.META_CAPI_TEST_EVENT_CODE;
  }

  try {
    var graph = await fetch(
      "https://graph.facebook.com/v21.0/" + encodeURIComponent(pixel) + "/events?access_token=" + encodeURIComponent(token),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );
    if (!graph.ok) {
      console.error("meta capi status", graph.status);
      res.status(502).json({ ok: false });
      return;
    }
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("meta capi request failed");
    res.status(502).json({ ok: false });
  }
}

handler.normalizeEmail = normalizeEmail;
handler.normalizePhone = normalizePhone;
module.exports = handler;
