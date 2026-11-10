(function () {
  "use strict";

  var cfg = window.CK_CONFIG || {};
  var PLACEHOLDER = "REPLACE_WITH_CK_EMAIL_OR_ALIAS";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var $ = function (id) { return document.getElementById(id); };

  var form = $("contact-form");
  var submitBtn = $("submit-btn");
  var statusEl = $("status");
  var successEl = $("success");
  var fallbackEl = $("fallback");
  var overlay = $("qr-overlay");
  var qrBox = $("qr-box");
  var qrUrl = $("qr-url");
  var qrChips = $("qr-chips");
  var lastFocus = null;

  function configured() {
    var t = cfg.FORMSUBMIT_TARGET;
    return typeof t === "string" && t.trim() !== "" && t !== PLACEHOLDER;
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function setStatus(text, isError) {
    setText(statusEl, text);
    statusEl.classList.toggle("is-error", !!isError);
  }

  function setError(field, message) {
    var input = $(field);
    var err = $(field + "-error");
    setText(err, message);
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function currentTag() {
    return new URLSearchParams(location.search).get("at") || "";
  }

  function pageUrlWithTag(tag) {
    var u = new URL(location.href);
    u.hash = "";
    if (tag) u.searchParams.set("at", tag); else u.searchParams.delete("at");
    return u.toString();
  }

  function applyOwner() {
    setText($("owner-name"), cfg.OWNER_NAME || "Cosmic Kitty");
    setText($("owner-tagline"), cfg.OWNER_TAGLINE || "Let's keep in touch");
    document.querySelectorAll(".owner-name-inline").forEach(function (el) {
      setText(el, cfg.OWNER_NAME || "Cosmic Kitty");
    });
    var tag = currentTag();
    if (tag) $("met_at").value = tag.slice(0, 120);
  }

  function readForm() {
    var ig = $("instagram").value.trim().replace(/^@+/, "");
    return {
      name: $("name").value.trim(),
      email: $("email").value.trim(),
      phone: $("phone").value.trim(),
      instagram: ig,
      met_at: $("met_at").value.trim(),
      note: $("note").value.trim(),
      consent: $("consent").checked ? "yes" : "no"
    };
  }

  function validate(data) {
    var ok = true;
    if (!data.name) { setError("name", "Please tell me your name."); ok = false; } else setError("name", "");
    if (!data.email) { setError("email", "An email is required so I can reach you."); ok = false; }
    else if (!EMAIL_RE.test(data.email)) { setError("email", "That email doesn't look right."); ok = false; }
    else setError("email", "");
    if (!ok) {
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
    }
    return ok;
  }

  function send(data) {
    var body = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      instagram: data.instagram,
      met_at: data.met_at,
      note: data.note,
      consent: data.consent,
      _subject: "New contact: " + data.name + " (" + (data.met_at || "unknown") + ")",
      _template: "table",
      _replyto: data.email,
      _honey: ""
    };
    if (cfg.CC_EMAIL) body._cc = cfg.CC_EMAIL;
    return fetch("https://formsubmit.co/ajax/" + encodeURIComponent(cfg.FORMSUBMIT_TARGET.trim()), {
      method: "POST",
      headers: { "Accept": "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res;
    });
  }

  function detailsText(data) {
    var lines = [
      "Name: " + data.name,
      "Email: " + data.email,
      "Phone: " + (data.phone || "-"),
      "Instagram: " + (data.instagram ? "@" + data.instagram : "-"),
      "Met at: " + (data.met_at || "-"),
      "Note: " + (data.note || "-"),
      "Ok to email about shows: " + data.consent
    ];
    return lines.join("\n");
  }

  function mailtoHref(data) {
    var to = (cfg.FALLBACK_EMAIL || "").trim();
    if (!to) return "";
    var subject = "New contact: " + data.name + (data.met_at ? " (" + data.met_at + ")" : "");
    var text = detailsText(data);
    var href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(text);
    if (href.length > 1500) {
      var short = Object.assign({}, data, { note: data.note.slice(0, 120) + "..." });
      href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(detailsText(short));
    }
    return href;
  }

  function showPanel(panel) {
    form.hidden = true;
    document.querySelector(".intro").hidden = true;
    panel.hidden = false;
    panel.focus();
  }

  function showSuccess(data) {
    var first = data.name.split(/\s+/)[0];
    setText($("success-title"), "Nice to meet you, " + first + "!");
    var links = $("owner-links");
    links.textContent = "";
    (cfg.OWNER_LINKS || []).forEach(function (l) {
      if (!l || !l.url) return;
      var a = document.createElement("a");
      a.className = "btn btn-ghost";
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = l.label || l.url;
      links.appendChild(a);
    });
    showPanel(successEl);
  }

  function showFallback(data, reason) {
    setText($("fallback-reason"), reason);
    setText($("fallback-details"), detailsText(data));
    var link = $("mailto-link");
    var href = mailtoHref(data);
    if (href) { link.href = href; link.hidden = false; } else link.hidden = true;
    $("copy-details").onclick = function () { copyText(detailsText(data)); };
    showPanel(fallbackEl);
  }

  function copyText(text) {
    var done = function () { setText($("copy-status"), "Copied."); };
    var fail = function () { setText($("copy-status"), "Couldn't copy automatically. Select the text above and copy it."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text) ? done() : fail(); });
    } else {
      legacyCopy(text) ? done() : fail();
    }
  }

  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function vcardEscape(s) {
    return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }

  function buildVcard() {
    var v = cfg.VCARD || {};
    var lines = ["BEGIN:VCARD", "VERSION:3.0", "FN:" + vcardEscape(v.fn || cfg.OWNER_NAME || "Cosmic Kitty")];
    if (v.email) lines.push("EMAIL:" + vcardEscape(v.email));
    if (v.url) lines.push("URL:" + vcardEscape(v.url));
    if (v.note) lines.push("NOTE:" + vcardEscape(v.note));
    lines.push("END:VCARD");
    return lines.join("\r\n") + "\r\n";
  }

  function saveVcard() {
    var blob = new Blob([buildVcard()], { type: "text/vcard;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "cosmic-kitty.vcf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function onSubmit(e) {
    e.preventDefault();
    if ($("_honey").value) return;
    var data = readForm();
    if (!validate(data)) return;

    if (!configured()) {
      showFallback(data, "Delivery not set up yet — your details are below, copy or email them.");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    setStatus("Sending your details…");

    send(data).then(function () {
      setStatus("");
      showSuccess(data);
    }).catch(function () {
      setStatus("");
      showFallback(data, "Couldn't send automatically (maybe no signal). Your details are below — copy or email them.");
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send";
    });
  }

  function renderQr(tag) {
    var url = pageUrlWithTag(tag);
    setText(qrUrl, url);
    qrBox.textContent = "";
    if (typeof window.qrcode !== "function") return;
    try {
      var qr = window.qrcode(0, "M");
      qr.addData(url);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    } catch (e) {
      qrBox.textContent = "";
    }
    qrChips.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", c.dataset.tag === tag ? "true" : "false");
    });
  }

  function buildChips() {
    qrChips.textContent = "";
    (cfg.EVENT_TAGS || []).forEach(function (tag) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.tag = tag;
      b.textContent = tag;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        history.replaceState(null, "", pageUrlWithTag(tag));
        $("met_at").value = tag;
        renderQr(tag);
      });
      qrChips.appendChild(b);
    });
  }

  function openQr() {
    lastFocus = document.activeElement;
    renderQr(currentTag());
    overlay.hidden = false;
    document.body.style.overflow = "hidden";
    $("qr-close").focus();
  }

  function closeQr() {
    overlay.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function init() {
    applyOwner();
    buildChips();
    form.addEventListener("submit", onSubmit);
    $("email").addEventListener("blur", function () {
      var v = this.value.trim();
      setError("email", v && !EMAIL_RE.test(v) ? "That email doesn't look right." : "");
    });
    $("name").addEventListener("input", function () { if (this.value.trim()) setError("name", ""); });
    $("email").addEventListener("input", function () { if (EMAIL_RE.test(this.value.trim())) setError("email", ""); });
    $("save-vcard").addEventListener("click", saveVcard);
    $("show-qr").addEventListener("click", openQr);
    $("qr-close").addEventListener("click", closeQr);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !overlay.hidden) closeQr();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
