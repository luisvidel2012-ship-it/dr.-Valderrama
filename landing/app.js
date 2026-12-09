(function () {
  var C = window.SITE_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function waUrl(text) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text);
  }
  function track(name, data) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, data || {}));
    if (typeof window.gtag === "function") window.gtag("event", name, data || {});
  }
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  // Botones WhatsApp con mensaje predefinido
  $$("[data-wa]").forEach(function (a) {
    a.href = waUrl(a.getAttribute("data-wa"));
    a.target = "_blank"; a.rel = "noopener";
  });
  $("#igLink").href = C.instagram;
  $("#telLink").href = "tel:+" + C.whatsapp;
  $("#telLink").textContent = "Llamar · " + C.phoneDisplay;

  // Centros
  var box = $("#centers"), sel = $("#centroSel");
  C.centers.forEach(function (c) {
    var hasUrl = !!c.bookingUrl;
    var href = hasUrl ? c.bookingUrl : waUrl("Hola Dr. Valderrama, quisiera agendar una consulta en " + c.name + ".");
    var maps = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.mapsQuery);
    var el = document.createElement("article");
    el.className = "center";
    el.innerHTML =
      '<div class="pin" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/></svg></div>' +
      '<h3>' + esc(c.name) + '</h3>' +
      '<p>' + esc(c.address) + ', ' + esc(c.city) + '</p>' +
      '<div class="center-a">' +
        '<a class="btn btn-primary" target="_blank" rel="noopener" data-track="agendar_' + c.id + '" href="' + esc(href) + '">' + (hasUrl ? "Agendar en línea" : "Agendar por WhatsApp") + '</a>' +
        '<a class="btn btn-ghost" target="_blank" rel="noopener" href="' + maps + '">Cómo llegar</a>' +
      '</div>';
    box.appendChild(el);
    var o = document.createElement("option"); o.textContent = c.name; sel.appendChild(o);
  });
  var any = document.createElement("option"); any.textContent = "Sin preferencia"; sel.appendChild(any);

  // Formulario -> WhatsApp (enlace real, funciona en cualquier visor)
  var form = $("#waForm"), send = $("#waSend");
  function msg() {
    var v = function (n) { return form.elements[n].value.trim(); };
    return "Hola Dr. Valderrama, soy " + (v("nombre") || "[nombre]") + ".\n" +
      "Motivo: " + v("motivo") + "\nArticulación: " + v("art") + "\nCentro preferido: " + v("centro") +
      (v("msg") ? "\nDetalle: " + v("msg") : "");
  }
  function refresh() { send.href = waUrl(msg()); }
  form.addEventListener("input", refresh); form.addEventListener("change", refresh);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  send.addEventListener("click", function (e) {
    if (!form.elements.nombre.value.trim()) {
      e.preventDefault(); form.elements.nombre.setAttribute("aria-invalid", "true"); form.elements.nombre.focus(); return;
    }
    form.elements.nombre.removeAttribute("aria-invalid"); refresh(); track("wa_form_submit");
  });
  refresh();

  // Revelado al hacer scroll
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12 }) : null;
  $$(".sec .wrap > *, .final > *, .stats > div").forEach(function (el) { el.classList.add("rv"); io ? io.observe(el) : el.classList.add("in"); });

  // Lámina de rodilla a pantalla completa
  var dlg = $("#kneeDlg");
  $("#openKnee").addEventListener("click", function () { dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", ""); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  // Tracking de clics
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-track]");
    if (a && a.tagName === "A") track(a.getAttribute("data-track"));
  });
})();
