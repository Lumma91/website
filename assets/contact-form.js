/* HubSpot: portal 245799888, form e980c101-066b-4320-a5e9-825c824fa915.
   Only firstname, email, phone and message are sent. Everything else stays
   inside message so an unknown property cannot 400 the submission.
   Budget values stay the Spanish strings /gracias already compares. */
(function () {
  var PORTAL = "245799888";
  var FORM = "e980c101-066b-4320-a5e9-825c824fa915";
  var URL = "https://api.hsforms.com/submissions/v3/integration/submit/" + PORTAL + "/" + FORM;

  function eventId() {
    return "lead_" + Date.now() + "_" + Math.random().toString(36).slice(2, 11);
  }

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.matches || !form.matches("[data-hubspot]")) return;
    e.preventDefault();

    var errorEl = form.querySelector("[data-error]");
    if (errorEl) {
      errorEl.classList.remove("visible");
      errorEl.textContent = "";
    }

    var formData = new FormData(form);
    var data = Object.fromEntries(formData);
    data.tipo = formData.getAll("tipo").map(function (value) {
      return String(value || "").trim();
    }).filter(Boolean).join(", ");
    var required = ["nombre", "empresa", "email", "whatsapp", "tipo", "proyecto", "presupuesto"];
    var missing = required.some(function (key) { return !String(data[key] || "").trim(); });
    if (missing) {
      if (errorEl) {
        errorEl.textContent = form.getAttribute("data-empty") || "Por favor completa todos los campos.";
        errorEl.classList.add("visible");
      }
      return;
    }

    var btn = form.querySelector("button[type='submit']");
    if (btn) {
      btn.disabled = true;
      btn.textContent = form.getAttribute("data-sending") || "Enviando…";
    }

    var id = eventId();
    var lang = form.getAttribute("data-lang") === "en" ? "EN" : "ES";
    var thanks = form.getAttribute("data-thanks") || "/gracias";
    try { sessionStorage.setItem("lumma_lead_event_id", id); } catch (err) {}
    try { sessionStorage.setItem("lumma_presupuesto", data.presupuesto); } catch (err) {}
    try {
      sessionStorage.setItem("lumma_siguiente", data.presupuesto === "Menos de USD 2,500" ? "revision" : "agenda");
    } catch (err) {}

    if (typeof fbq !== "undefined") {
      try {
        fbq("track", "Lead", {
          content_name: "Conversación de proyecto",
          value: 0,
          currency: "USD"
        }, { eventID: id });
      } catch (err) {}
    }

    var source = "n/d";
    try { if (typeof window.lummaSource === "function") source = window.lummaSource(); } catch (err) {}

    var message = [
      "Empresa: " + data.empresa,
      "Web y redes: " + (String(data.enlaces || "").trim() || "n/d"),
      "Tipo de proyecto: " + data.tipo,
      "Qué quiere resolver: " + data.proyecto,
      "Inversión estimada: " + data.presupuesto,
      "Idioma: " + lang,
      "Origen: " + source,
      "Fuente: Landing /conversacion"
    ].join("\n");

    var payload = {
      submittedAt: Date.now(),
      fields: [
        { objectTypeId: "0-1", name: "firstname", value: data.nombre },
        { objectTypeId: "0-1", name: "email", value: data.email },
        { objectTypeId: "0-1", name: "phone", value: data.whatsapp },
        { objectTypeId: "0-1", name: "message", value: message }
      ],
      context: { pageUri: window.location.href, pageName: document.title }
    };

    fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(function () {}).finally(function () {
      window.location.href = thanks;
    });
  }, true);
})();
