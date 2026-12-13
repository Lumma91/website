/* Landing /contenido.
   Portal y formulario: assets/contenido-hubspot.js
   (cuenta sonia@lummacreative.com). Este archivo no tiene los IDs.

   firstname, email, phone y message siempre van. Tipo de negocio,
   presupuesto, plazo, website, UTM y fbclid van además como
   campos propios. Si HubSpot rechaza uno de esos nombres, el mismo
   lead se reenvía solo con los cuatro primeros. El message siempre
   lleva el registro completo.

   Meta Lead (pixel 1023247670057801) se dispara solo si HubSpot
   responde 2xx, con eventID. Una recarga, o una visita sin envío,
   no lo dispara. No escribe lumma_lead_event_id, así que /gracias
   sigue igual. El reel solo pide el mp4 al pulsar. */
(function () {
  var ADS_KEY = "lumma_contenido_ads";
  var READY_KEY = "lumma_contenido_listo";
  var AD_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];

  function eventId() {
    return "contenido_" + Date.now() + "_" + Math.random().toString(36).slice(2, 11);
  }

  function cookie(name) {
    var parts = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf("=");
      if (eq > -1 && parts[i].slice(0, eq) === name) {
        try { return decodeURIComponent(parts[i].slice(eq + 1)); } catch (err) { return ""; }
      }
    }
    return "";
  }

  function readAds() {
    var params = new URLSearchParams(location.search);
    var ads = {};
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem(ADS_KEY) || "{}") || {}; } catch (err) {}
    AD_KEYS.forEach(function (key) {
      var fresh = params.get(key);
      var value = (fresh || stored[key] || "").trim();
      if (value) ads[key] = value.slice(0, 200);
    });
    try { sessionStorage.setItem(ADS_KEY, JSON.stringify(ads)); } catch (err) {}
    return ads;
  }

  function metaClickIds(ads) {
    var fbp = cookie("_fbp");
    var fbc = cookie("_fbc");
    if (!fbc && ads.fbclid) fbc = "fb.1." + Date.now() + "." + ads.fbclid;
    return { fbp: fbp, fbc: fbc };
  }

  function line(label, value) {
    return label + ": " + (String(value || "").trim() || "n/d");
  }

  function showError(form, text) {
    var errorEl = form.querySelector("[data-error]");
    if (!errorEl) return;
    errorEl.textContent = text;
    errorEl.classList.add("visible");
  }

  function clearError(form) {
    var errorEl = form.querySelector("[data-error]");
    if (!errorEl) return;
    errorEl.textContent = "";
    errorEl.classList.remove("visible");
  }

  function showBooking() {
    var formCard = document.querySelector("[data-state='form']");
    var book = document.querySelector("[data-state='book']");
    if (formCard) formCard.hidden = true;
    if (!book) return;
    book.hidden = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    book.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    var link = book.querySelector("a");
    if (link) link.focus();
  }

  function fireLead(id, clicks) {
    if (typeof fbq !== "undefined") {
      try {
        fbq("track", "Lead", {
          content_name: "Contenido mensual",
          content_category: "conversacion-40",
          value: 0,
          currency: "USD"
        }, { eventID: id });
      } catch (err) {}
    }
    try {
      fetch("/api/meta-capi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          event_id: id,
          event_source_url: location.href,
          email: clicks.email,
          phone: clicks.phone,
          fbp: clicks.fbp,
          fbc: clicks.fbc
        })
      }).catch(function () {});
    } catch (err) {}
  }

  function hubspotTarget() {
    var cfg = window.LUMMA_CONTENIDO_HUBSPOT || {};
    var portalId = String(cfg.portalId || "").trim();
    var formGuid = String(cfg.formGuid || "").trim();
    var portalOk = /^[0-9]{4,}$/.test(portalId);
    var guidOk = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(formGuid);
    if (!portalOk || !guidOk) return { endpoint: "", portalOk: portalOk, guidOk: guidOk };
    return {
      endpoint: "https://api.hsforms.com/submissions/v3/integration/submit/" + portalId + "/" + formGuid,
      portalOk: true,
      guidOk: true
    };
  }

  /* website es la propiedad estándar. Un @usuario pasa a URL de
     Instagram. Lo que no es una URL no se manda aquí: sigue en message. */
  function websiteValue(raw) {
    var value = String(raw || "").trim();
    if (!value) return "";
    if (/^https?:\/\//i.test(value)) return value.slice(0, 500);
    var handle = value.match(/^@([A-Za-z0-9._]{1,60})$/);
    if (handle) return "https://instagram.com/" + handle[1];
    var bare = value.replace(/^\/\//, "");
    if (/^(?:www\.)?(?:instagram\.com|instagr\.am)\/[A-Za-z0-9._]+\/?$/i.test(bare)) {
      return "https://" + bare.replace(/^www\./i, "");
    }
    if (/^[A-Za-z0-9.-]+\.[A-Za-z]{2,}(?:\/\S*)?$/.test(bare)) return "https://" + bare;
    return "";
  }

  function post(endpoint, fields) {
    return fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submittedAt: Date.now(),
        fields: fields,
        context: {
          pageUri: location.href,
          pageName: document.title,
          hutk: cookie("hubspotutk") || undefined
        }
      })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return { ok: res.ok, status: res.status, body: body };
      });
    });
  }

  function fieldRejected(result) {
    if (result.ok) return false;
    var errors = (result.body && result.body.errors) || [];
    return errors.some(function (err) {
      var blob = ((err.errorType || "") + " " + (err.message || "")).toUpperCase();
      return blob.indexOf("FIELD") !== -1 || blob.indexOf("PROPERTY") !== -1;
    });
  }

  var reel = document.querySelector("[data-reel]");
  if (reel) {
    var reelButton = reel.querySelector("button");
    if (reelButton) {
      reelButton.addEventListener("click", function () {
        var src = reel.getAttribute("data-src");
        if (!src) return;
        var video = document.createElement("video");
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.preload = "none";
        video.setAttribute("playsinline", "");
        video.src = src;
        reel.replaceChildren(video);
        var play = video.play();
        if (play && play.catch) play.catch(function () {});
      });
    }
  }

  try { if (sessionStorage.getItem(READY_KEY) === "1") showBooking(); } catch (err) {}

  var form = document.querySelector("form[data-form='contenido']");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearError(form);

    var data = Object.fromEntries(new FormData(form));
    ["nombre", "whatsapp", "email", "empresa", "tipo", "presupuesto", "plazo"].forEach(function (key) {
      data[key] = String(data[key] || "").trim();
    });
    data.enlaces = String(data.enlaces || "").trim();

    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
    var phoneOk = (data.whatsapp.match(/\d/g) || []).length >= 7;
    var missing = !data.nombre || !data.empresa || !data.tipo || !data.presupuesto || !data.plazo || !emailOk || !phoneOk;
    if (missing) {
      showError(form, "Por favor completa todos los campos.");
      return;
    }

    var target = hubspotTarget();
    if (!target.endpoint) {
      showError(form, target.portalOk
        ? "Esta landing todavía no tiene el formulario de HubSpot."
        : "Esta landing todavía no está conectada a HubSpot.");
      return;
    }
    var endpoint = target.endpoint;

    var button = form.querySelector("button[type='submit']");
    var label = button ? button.textContent : "";
    if (button) {
      button.disabled = true;
      button.textContent = "Enviando…";
    }

    var ads = readAds();
    var clicks = metaClickIds(ads);
    clicks.email = data.email;
    clicks.phone = data.whatsapp;
    var id = eventId();

    var message = [
      "Landing: /contenido",
      line("Negocio", data.empresa),
      line("Web o Instagram", data.enlaces),
      line("Tipo de negocio", data.tipo),
      line("Presupuesto mensual", data.presupuesto),
      line("Plazo", data.plazo),
      "Idioma: ES",
      line("utm_source", ads.utm_source),
      line("utm_medium", ads.utm_medium),
      line("utm_campaign", ads.utm_campaign),
      line("utm_content", ads.utm_content),
      line("utm_term", ads.utm_term),
      line("fbclid", ads.fbclid),
      line("fbp", clicks.fbp),
      line("fbc", clicks.fbc),
      line("Página", location.href)
    ].join("\n");

    function field(name, value) {
      return { objectTypeId: "0-1", name: name, value: value };
    }

    var base = [
      field("firstname", data.nombre),
      field("email", data.email),
      field("phone", data.whatsapp),
      field("message", message)
    ];
    var extra = [
      field("company", data.empresa),
      field("website", websiteValue(data.enlaces)),
      field("tipo_de_negocio", data.tipo),
      field("presupuesto_mensual", data.presupuesto),
      field("plazo", data.plazo),
      field("utm_source", ads.utm_source || ""),
      field("utm_medium", ads.utm_medium || ""),
      field("utm_campaign", ads.utm_campaign || ""),
      field("utm_content", ads.utm_content || ""),
      field("utm_term", ads.utm_term || ""),
      field("fbclid", ads.fbclid || "")
    ].filter(function (item) { return item.value; });

    post(endpoint, base.concat(extra)).then(function (result) {
      if (fieldRejected(result)) return post(endpoint, base);
      return result;
    }).then(function (result) {
      if (!result || !result.ok) throw new Error("hubspot");
      try { sessionStorage.setItem(READY_KEY, "1"); } catch (err) {}
      fireLead(id, clicks);
      showBooking();
    }).catch(function () {
      if (button) {
        button.disabled = false;
        button.textContent = label;
      }
      showError(form, "No se pudo enviar. Inténtalo de nuevo en un momento.");
    });
  });

  readAds();
})();
