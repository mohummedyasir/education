// EduEnlist — client-side interactivity (progressive enhancement)
(function () {
  "use strict";

  // Mobile nav toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      var expanded = nav.classList.contains("open");
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    });
  }

  // Homepage search -> redirect to jobs page with query params
  var heroForm = document.querySelector("[data-hero-search]");
  if (heroForm) {
    heroForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var params = new URLSearchParams();
      var q = heroForm.querySelector("[name=q]");
      var country = heroForm.querySelector("[name=country]");
      if (q && q.value.trim()) params.set("q", q.value.trim());
      if (country && country.value) params.set("country", country.value);
      var qs = params.toString();
      window.location.href = "/jobs/" + (qs ? "?" + qs : "");
    });
  }

  // Scroll reveal
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Count-up stats
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    var seen = false;
    var run = function () {
      if (seen) return; seen = true;
      counters.forEach(function (el) {
        var target = parseInt(el.getAttribute("data-count"), 10) || 0;
        var suffix = el.getAttribute("data-suffix") || "";
        var start = null, dur = 1200;
        var tick = function (ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.floor(eased * target) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };
    if ("IntersectionObserver" in window) {
      var statSection = counters[0].closest("section") || counters[0];
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { run(); cio.disconnect(); } });
      }, { threshold: 0.3 });
      cio.observe(statSection);
    } else { run(); }
  }

  // Job-alert subscribe (demo — swap for real endpoint on launch)
  var alertForm = document.querySelector("[data-alert-form]");
  if (alertForm) {
    alertForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = alertForm.parentElement.querySelector("[data-ok]");
      if (ok) ok.style.display = "block";
      alertForm.reset();
    });
  }

  // Apply / Contact / Employer forms -> open email client with prefilled details
  document.querySelectorAll("[data-mailto]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var to = form.getAttribute("data-mailto");
      var subject = form.getAttribute("data-subject") || "Enquiry via EduEnlist";
      var lines = [];
      form.querySelectorAll("input, select, textarea").forEach(function (f) {
        if (!f.name || f.type === "submit") return;
        var label = (f.getAttribute("data-label") || f.name);
        lines.push(label + ": " + f.value);
      });
      var ok = form.querySelector("[data-ok]");
      if (ok) ok.style.display = "block";
      window.location.href =
        "mailto:" + to + "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\n"));
    });
  });

  // Jobs page live filtering
  var listEl = document.querySelector("[data-job-list]");
  if (!listEl) return;

  var cards = Array.prototype.slice.call(listEl.querySelectorAll("[data-job]"));
  var qInput = document.querySelector("[data-filter-q]");
  var countrySel = document.querySelector("[data-filter-country]");
  var specialtySel = document.querySelector("[data-filter-specialty]");
  var typeSel = document.querySelector("[data-filter-type]");
  var countEl = document.querySelector("[data-result-count]");
  var emptyEl = document.querySelector("[data-empty]");

  // Prefill from URL
  var url = new URLSearchParams(window.location.search);
  if (qInput && url.get("q")) qInput.value = url.get("q");
  if (countrySel && url.get("country")) countrySel.value = url.get("country");
  if (specialtySel && url.get("specialty")) specialtySel.value = url.get("specialty");
  if (typeSel && url.get("type")) typeSel.value = url.get("type");

  function apply() {
    var q = (qInput && qInput.value || "").toLowerCase().trim();
    var country = countrySel && countrySel.value || "";
    var specialty = specialtySel && specialtySel.value || "";
    var type = typeSel && typeSel.value || "";
    var visible = 0;

    cards.forEach(function (card) {
      var haystack = (card.getAttribute("data-search") || "").toLowerCase();
      var matchQ = !q || haystack.indexOf(q) !== -1;
      var matchCountry = !country || card.getAttribute("data-country") === country;
      var matchSpecialty = !specialty || card.getAttribute("data-specialty") === specialty;
      var matchType = !type || card.getAttribute("data-type") === type;
      var show = matchQ && matchCountry && matchSpecialty && matchType;
      card.style.display = show ? "" : "none";
      if (show) visible++;
    });

    if (countEl) countEl.textContent = visible;
    if (emptyEl) emptyEl.style.display = visible === 0 ? "block" : "none";
  }

  [qInput, countrySel, specialtySel, typeSel].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", apply);
    el.addEventListener("change", apply);
  });

  apply();
})();
