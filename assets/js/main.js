/**
 * Jerusalem Mission Centre — shared UI
 * Mobile nav, active link, footer year, events filter, contact form (client-side).
 */
(function () {
  "use strict";

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function isNarrowNav() {
    return window.matchMedia("(max-width: 47.99rem)").matches;
  }

  function syncNavAccessibility() {
    var nav = qs("[data-nav]");
    var toggle = qs("[data-nav-toggle]");
    if (!nav) return;
    if (!isNarrowNav()) {
      nav.removeAttribute("aria-hidden");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
    } else {
      var open = document.body.classList.contains("nav-open");
      nav.setAttribute("aria-hidden", open ? "false" : "true");
      if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
  }

  function setNavOpen(open) {
    document.body.classList.toggle("nav-open", open);
    syncNavAccessibility();
  }

  function initMobileNav() {
    var toggle = qs("[data-nav-toggle]");
    var nav = qs("[data-nav]");
    var backdrop = qs("[data-nav-backdrop]");
    if (!toggle || !nav) return;

    syncNavAccessibility();

    toggle.addEventListener("click", function () {
      if (!isNarrowNav()) return;
      var open = !document.body.classList.contains("nav-open");
      setNavOpen(open);
    });

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setNavOpen(false);
      });
    }

    qsa(".nav__link", nav).forEach(function (link) {
      link.addEventListener("click", function () {
        if (isNarrowNav()) {
          setNavOpen(false);
        }
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNavOpen(false);
    });

    window.addEventListener("resize", function () {
      syncNavAccessibility();
    });
  }

  function initActiveNav() {
    var path = window.location.pathname || "";
    var parts = path.split("/").filter(function (p) {
      return p.length;
    });
    var last = parts[parts.length - 1] || "";
    var file = last.indexOf(".html") !== -1 ? last : "index.html";
    var hash = window.location.hash || "";

    qsa(".nav__link").forEach(function (link) {
      var href = link.getAttribute("href") || "";
      var hashPos = href.indexOf("#");
      if (hashPos !== -1) {
        var hrefFile = href.slice(0, hashPos);
        var hrefHash = href.slice(hashPos);
        if (hrefFile === file && hrefHash === hash) {
          link.classList.add("is-active");
          link.setAttribute("aria-current", "page");
        }
      } else if (href === file) {
        if (file === "media.html" && hash === "#live") {
          return;
        }
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function initFooterYear() {
    var el = qs("[data-year]");
    if (el) el.textContent = String(new Date().getFullYear());
  }

  function initEventsFilter() {
    var root = qs("[data-events-filter]");
    if (!root) return;

    var rows = qsa("[data-event-date]", root);
    var buttons = qsa("[data-events-tab]", root);

    function monthKey(isoDate) {
      if (!isoDate || isoDate.length < 7) return "";
      return isoDate.slice(0, 7);
    }

    function currentMonthKey() {
      var d = new Date();
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, "0");
      return y + "-" + m;
    }

    function applyFilter(mode) {
      var nowMonth = currentMonthKey();
      rows.forEach(function (row) {
        var d = row.getAttribute("data-event-date") || "";
        var show = mode === "all" || monthKey(d) === nowMonth;
        row.hidden = !show;
      });
    }

    buttons.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-events-tab") || "all";
        buttons.forEach(function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        applyFilter(mode);
      });
      if (i === 0) btn.setAttribute("aria-selected", "true");
      else btn.setAttribute("aria-selected", "false");
    });

    applyFilter("all");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function nextServiceTarget(dayIndex, hour, minute) {
    var now = new Date();
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    var delta = (dayIndex - t.getDay() + 7) % 7;
    t.setDate(t.getDate() + delta);
    if (t.getTime() <= now.getTime()) {
      t.setDate(t.getDate() + 7);
    }
    return t;
  }

  function updateCountdownRoot(root) {
    var dayIndex = parseInt(root.getAttribute("data-target-day") || "0", 10);
    var hour = parseInt(root.getAttribute("data-target-hour") || "8", 10);
    var minute = parseInt(root.getAttribute("data-target-minute") || "0", 10);
    if (dayIndex < 0 || dayIndex > 6) dayIndex = 0;

    var elDays = qs("[data-cd-days]", root);
    var elHours = qs("[data-cd-hours]", root);
    var elMins = qs("[data-cd-mins]", root);
    var elSecs = qs("[data-cd-secs]", root);
    var elPast = qs("[data-countdown-past]", root);

    var target = nextServiceTarget(dayIndex, hour, minute);
    var now = new Date();
    var ms = target.getTime() - now.getTime();
    if (ms <= 0) {
      if (elPast) elPast.hidden = false;
      if (elDays) elDays.textContent = "0";
      if (elHours) elHours.textContent = "0";
      if (elMins) elMins.textContent = "0";
      if (elSecs) elSecs.textContent = "0";
      return;
    }
    if (elPast) elPast.hidden = true;
    var s = Math.floor(ms / 1000);
    var days = Math.floor(s / 86400);
    s -= days * 86400;
    var hours = Math.floor(s / 3600);
    s -= hours * 3600;
    var mins = Math.floor(s / 60);
    var secs = s - mins * 60;
    if (elDays) elDays.textContent = String(days);
    if (elHours) elHours.textContent = String(hours);
    if (elMins) elMins.textContent = pad2(mins);
    if (elSecs) elSecs.textContent = pad2(secs);
  }

  function initCountdown() {
    var roots = qsa("[data-countdown]");
    if (!roots.length) return;

    function tickAll() {
      roots.forEach(updateCountdownRoot);
    }

    tickAll();
    setInterval(tickAll, 1000);
  }

  function initNewsletter() {
    qsa("[data-newsletter-form]").forEach(function (form) {
      var wrap =
        (typeof form.closest === "function" && form.closest("[data-newsletter-wrap]")) ||
        form.parentElement;
      var thanks = qs("[data-newsletter-thanks]", wrap);
      var emailInput = qs('input[type="email"]', form);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        var email = emailInput ? emailInput.value : "";
        var office = "placeholder@example.com";
        var subject = encodeURIComponent("Newsletter subscription — JMC Njiro");
        var body = encodeURIComponent("Please add this email to the church newsletter:\n\n" + email);
        if (thanks) {
          thanks.hidden = false;
          thanks.innerHTML =
            "<strong>Thank you!</strong> We’ve noted your interest. " +
            "You can also send a blank email with your address using " +
            "<a href=\"mailto:" +
            office +
            "?subject=" +
            subject +
            "&body=" +
            body +
            '">this link</a> until an automated list is connected.';
        }
        form.reset();
      });
    });
  }

  function initBackToTop() {
    var btn = qs("[data-back-to-top]");
    if (!btn) return;
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      btn.hidden = y < 400;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function initContactForm() {
    var form = qs("[data-contact-form]");
    if (!form) return;

    var success = qs("[data-form-success]");
    /* Replace with your public contact email when ready (see HTML comment on contact page). */
    var contactEmail = "placeholder@example.com";

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var name = (qs('[name="name"]', form) && qs('[name="name"]', form).value) || "";
      var email = (qs('[name="email"]', form) && qs('[name="email"]', form).value) || "";
      var message = (qs('[name="message"]', form) && qs('[name="message"]', form).value) || "";

      var subject = encodeURIComponent("JMC Njiro — website message");
      var body = encodeURIComponent(
        "Name: " + name + "\nEmail: " + email + "\n\n" + message
      );
      var mailto = "mailto:" + contactEmail + "?subject=" + subject + "&body=" + body;

      if (success) {
        success.classList.add("is-visible");
        success.innerHTML =
          "<strong>Message ready to send.</strong> " +
          "No server is configured yet—tap “Open email app” to send this in your mail client, " +
          "or copy our address from the contact details.";
      }

      var openBtn = qs("[data-mailto-open]");
      if (openBtn) {
        openBtn.href = mailto;
        openBtn.hidden = false;
      }

      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initActiveNav();
    initFooterYear();
    initEventsFilter();
    initContactForm();
    initCountdown();
    initNewsletter();
    initBackToTop();
  });
})();
