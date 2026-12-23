(function () {
  "use strict";

  var W = window.WEDDING;
  document.documentElement.classList.add("js");

  // ───────── translations ─────────
  var T = {
    en: {
      saveTheDate: "Save the Date",
      together: "Together with their families",
      married: "are getting married",
      countdownLead: "Counting down to forever",
      days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds",
      signupTitle: "Stay in touch",
      signupSub1: "A formal invitation will follow.",
      signupSub2: "Leave your details and we'll send you everything you need to know.",
      firstName: "First name", lastName: "Last name",
      contactHint: "How should we reach you? An email address or a Canadian phone number: one is enough.",
      email: "Email address", or: "or", phone: "Canadian phone number",
      submit: "Keep me posted",
      sending: "Sending…",
      thanksTitle: "Thank you!",
      thanksBody: "You're on our list. We'll be in touch with the formal invitation.",
      thanksDup: "You were already on our list, so there's nothing more to do. See you there!",
      calLead: "Don't miss it",
      calTitle: "Save the day in your calendar",
      calBtn: "Add to calendar",
      calHint: "Works with Apple, Google and Outlook calendars",
      calApple: "Apple Calendar",
      calOutlook: "Outlook Calendar",
      calPreview: "Apple Calendar doesn't open from this preview link yet. For now, please use Google Calendar or Outlook Calendar.",
      closing1: "We can't wait",
      closing2: "to celebrate with you",
      questions: "Questions? Write to us at",
      errRequired: "Please fill in your first and last name.",
      errContact: "Please leave an email address or a Canadian phone number.",
      errEmail: "That email address doesn't look quite right.",
      errPhone: "That doesn't look like a Canadian phone number (10 digits, e.g. 514 555 0123).",
      errServer: "Something went wrong on our side. Please try again in a moment.",
      errNetwork: "We couldn't reach the server. Check your connection and try again.",
      notOpen: "Thanks! This is a preview, so sign-ups aren't open yet. They will be when the site goes live.",
      icsTitle: "Anthony & Alice's Wedding",
      icsDesc: "Save the date! A formal invitation will follow.",
      musicLabel: "Background music",
      photoAlt: "Anthony and Alice on the beach at sunset",
      envEyebrow: "Save the date",
      envOpen: "Open the invitation",
      envTap: "Tap to open",
    },
    fr: {
      saveTheDate: "Réservez la date",
      together: "Avec leurs familles",
      married: "vont se marier",
      countdownLead: "Le compte à rebours est lancé",
      days: "Jours", hours: "Heures", minutes: "Minutes", seconds: "Secondes",
      signupTitle: "Restons en contact",
      signupSub1: "Une invitation officielle suivra.",
      signupSub2: "Laissez-nous vos coordonnées et nous vous enverrons tous les détails.",
      firstName: "Prénom", lastName: "Nom",
      contactHint: "Comment vous joindre ? Une adresse courriel ou un numéro de téléphone canadien : l'un ou l'autre suffit.",
      email: "Courriel", or: "ou", phone: "Téléphone canadien",
      submit: "Tenez-moi au courant",
      sending: "Envoi…",
      thanksTitle: "Merci !",
      thanksBody: "Vous êtes sur notre liste. Nous vous ferons parvenir l'invitation officielle.",
      thanksDup: "Vous étiez déjà sur notre liste, rien d'autre à faire. À bientôt !",
      calLead: "À ne pas manquer",
      calTitle: "Ajoutez la date à votre calendrier",
      calBtn: "Ajouter au calendrier",
      calHint: "Compatible avec Apple, Google et Outlook",
      calApple: "Calendrier Apple",
      calOutlook: "Calendrier Outlook",
      calPreview: "Le Calendrier Apple ne s'ouvre pas encore depuis ce lien d'aperçu. En attendant, utilisez Google Calendar ou le Calendrier Outlook.",
      closing1: "Nous avons hâte",
      closing2: "de célébrer avec vous",
      questions: "Des questions ? Écrivez-nous à",
      errRequired: "Veuillez indiquer votre prénom et votre nom.",
      errContact: "Veuillez indiquer une adresse courriel ou un numéro de téléphone canadien.",
      errEmail: "Cette adresse courriel ne semble pas valide.",
      errPhone: "Ce numéro ne semble pas être un numéro canadien (10 chiffres, p. ex. 514 555 0123).",
      errServer: "Un problème est survenu de notre côté. Veuillez réessayer dans un instant.",
      errNetwork: "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.",
      notOpen: "Merci ! Ceci est un aperçu : les inscriptions ne sont pas encore ouvertes. Elles le seront à la mise en ligne du site.",
      icsTitle: "Mariage d'Anthony et Alice",
      icsDesc: "Réservez la date ! Une invitation officielle suivra.",
      musicLabel: "Musique de fond",
      photoAlt: "Anthony et Alice sur la plage au coucher du soleil",
      envEyebrow: "Réservez la date",
      envOpen: "Ouvrir l'invitation",
      envTap: "Touchez pour ouvrir",
    },
  };

  var browserFr = (navigator.language || "").toLowerCase().indexOf("fr") === 0;
  var lang = browserFr ? "fr" : "en";

  // The local server's /api/signup only exists on this computer. Anywhere
  // else (e.g. the shared preview) the form says sign-ups aren't open yet,
  // until formEndpoint points at a real online collector.
  var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var endpoint = W.formEndpoint === "/api/signup" && !isLocal ? "" : W.formEndpoint;

  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  // calendar day of the wedding, independent of the guest's time zone
  var ymdParts = W.date.slice(0, 10).split("-").map(Number);
  var weddingDay = new Date(ymdParts[0], ymdParts[1] - 1, ymdParts[2]);
  // exact moment of the ceremony, in Montreal time
  var weddingDate = new Date(W.date + ":00" + W.utcOffset);

  function t(key) { return T[lang][key]; }

  function formatDate() {
    var locale = lang === "fr" ? "fr-CA" : "en-CA";
    var parts = new Intl.DateTimeFormat(locale, {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    }).format(weddingDay);
    return parts;
  }

  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(function (el) {
      var val = T[lang][el.getAttribute("data-i18n")];
      if (val) el.textContent = val;
    });
    // data-i18n-attr="aria-label:key;title:key" translates attributes
    $$("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var bits = pair.split(":");
        var val = T[lang][bits[1]];
        if (val) el.setAttribute(bits[0], val);
      });
    });
    $$(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    $("#dateLine").textContent = formatDate();
    $("#placeLine").textContent = W.place[lang];
    setCalendarLinks();
    if (!$("#thanks").hidden && $("#thanks").dataset.dup === "1") {
      $("#thanks [data-i18n='thanksBody']").textContent = t("thanksDup");
    }
  }

  $$(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      lang = b.dataset.lang;
      applyLang();
    });
  });

  // ───────── names, contact ─────────
  $("#nameOne").textContent = W.names.first;
  $("#nameTwo").textContent = W.names.second;

  if (W.contactEmail) {
    var link = $("#contactLink");
    link.href = "mailto:" + W.contactEmail;
    link.textContent = W.contactEmail;
    $("#contactLine").hidden = false;
  }

  // ───────── countdown ─────────
  var cd = { d: $("#cdDays"), h: $("#cdHours"), m: $("#cdMins"), s: $("#cdSecs") };
  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function tick() {
    var diff = Math.max(0, weddingDate.getTime() - Date.now());
    var s = Math.floor(diff / 1000);
    cd.d.textContent = Math.floor(s / 86400);
    cd.h.textContent = pad(Math.floor((s % 86400) / 3600));
    cd.m.textContent = pad(Math.floor((s % 3600) / 60));
    cd.s.textContent = pad(s % 60);
  }
  tick();
  setInterval(tick, 1000);

  // ───────── reveal on scroll ─────────
  // started once the envelope is opened, so the page arrives as it opens
  function startReveal() {
    if (!("IntersectionObserver" in window)) {
      $$(".reveal").forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(function (el, i) {
      if (el.closest(".hero")) el.style.transitionDelay = (i * 0.12) + "s";
      io.observe(el);
    });
  }

  // ───────── the sealed envelope ─────────
  // Until it is opened it covers the screen: the page can't scroll and
  // nothing behind it can be reached (only the music and language buttons).
  var gate = $("#gate");
  var envelope = $("#envelope");
  var page = [$("header.hero"), $("main"), $("footer.closing")];
  var setInert = function (on) {
    page.forEach(function (el) {
      if (on) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });
  };

  if (gate && envelope) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setInert(true);

    envelope.addEventListener("click", function () {
      if (envelope.classList.contains("is-open")) return;
      var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      envelope.classList.add("is-open");
      // timers rather than transitionend: that never fires when motion is reduced
      window.setTimeout(function () {
        window.scrollTo(0, 0);
        document.documentElement.classList.remove("sealed");
        setInert(false);
        gate.classList.add("is-done");
        startReveal();
        $(".hero .mirror").focus({ preventScroll: true });
        window.setTimeout(function () { gate.hidden = true; }, 950);
      }, still ? 550 : 2600);
    });
  } else {
    document.documentElement.classList.remove("sealed");
    startReveal();
  }

  // ───────── rose petals ─────────
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    var box = $(".petals");
    // petals fall the full height of the hero, which is taller than the screen
    var setFall = function () {
      box.style.setProperty("--fall", (box.offsetHeight + 80) + "px");
    };
    setFall();
    window.addEventListener("resize", setFall);
    window.addEventListener("load", setFall);

    // enough petals that every screen of the tall hero gets plenty
    var phone = window.innerWidth < 600;
    var screens = box.offsetHeight / window.innerHeight;
    var count = Math.min(phone ? 32 : 48, Math.round(screens * (phone ? 18 : 24)));
    var kinds = ["blush", "blush", "rose", "rose", "ivory", "curl"];
    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "petal petal--" + kinds[i % kinds.length];
      var inner = document.createElement("i");
      var size = 14 + Math.random() * 14;
      var fall = 16 + Math.random() * 12;
      var sway = 3 + Math.random() * 3;
      var spin = 5 + Math.random() * 6;
      p.style.left = (Math.random() * 100) + "%";
      p.style.width = size + "px";
      p.style.height = (size * 1.05) + "px";
      p.style.animationDuration = fall + "s, " + sway + "s";
      p.style.animationDelay = (-Math.random() * fall) + "s, " + (-Math.random() * sway) + "s";
      inner.style.animationDuration = spin + "s";
      inner.style.animationDelay = (-Math.random() * spin) + "s";
      if (Math.random() < 0.5) inner.style.animationDirection = "reverse";
      p.appendChild(inner);
      box.appendChild(p);
    }
  }

  // ───────── sign-up form ─────────
  var form = $("#signupForm");
  var msg = $("#formMsg");
  var btn = $("#submitBtn");
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Canadian (NANP) number: 10 digits, optional leading 1 / +1, and the
  // area code and exchange can't start with 0 or 1. Returns "(514) 555-0123" or "".
  function canadianPhone(raw) {
    var digits = raw.replace(/\D/g, "");
    if (digits.length === 11 && digits.charAt(0) === "1") digits = digits.slice(1);
    if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return "";
    return "(" + digits.slice(0, 3) + ") " + digits.slice(3, 6) + "-" + digits.slice(6);
  }

  function setInvalid(input, bad) {
    input.closest(".field").classList.toggle("invalid", bad);
  }

  function showThanks(duplicate) {
    form.hidden = true;
    var thanks = $("#thanks");
    thanks.hidden = false;
    thanks.dataset.dup = duplicate ? "1" : "0";
    if (duplicate) thanks.querySelector("[data-i18n='thanksBody']").textContent = t("thanksDup");
  }

  function resetButton() {
    btn.disabled = false;
    btn.firstElementChild.textContent = t("submit");
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    msg.textContent = "";

    var first = form.first_name.value.trim();
    var last = form.last_name.value.trim();
    var email = form.email.value.trim();
    var phoneRaw = form.phone.value.trim();
    var phone = phoneRaw ? canadianPhone(phoneRaw) : "";
    var emailBad = email !== "" && !emailRe.test(email);
    var phoneBad = phoneRaw !== "" && !phone;
    var noContact = !email && !phoneRaw;

    setInvalid(form.first_name, !first);
    setInvalid(form.last_name, !last);
    setInvalid(form.email, emailBad || noContact);
    setInvalid(form.phone, phoneBad || noContact);

    if (!first || !last) { msg.textContent = t("errRequired"); return; }
    if (noContact) { msg.textContent = t("errContact"); return; }
    if (emailBad) { msg.textContent = t("errEmail"); return; }
    if (phoneBad) { msg.textContent = t("errPhone"); return; }
    if (phone) form.phone.value = phone;
    if (!endpoint) { msg.textContent = t("notOpen"); return; }

    btn.disabled = true;
    btn.firstElementChild.textContent = t("sending");

    var body = new URLSearchParams({
      first_name: first,
      last_name: last,
      email: email,
      phone: phone,
      lang: lang,
      website: form.website.value, // honeypot
    });

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    }).then(function (res) {
      if (!res.ok) {
        msg.textContent = t("errServer");
        resetButton();
        return;
      }
      return res.json().then(function (data) {
        // Google Apps Script always answers 200, so errors come back in the body
        if (data && data.status === "error") {
          msg.textContent = t("errServer");
          resetButton();
          return;
        }
        showThanks(data && data.status === "duplicate");
      }, function () {
        showThanks(false); // endpoint accepted it but didn't send JSON back
      });
    }, function () {
      msg.textContent = t("errNetwork");
      resetButton();
    });
  });

  ["first_name", "last_name", "email", "phone"].forEach(function (name) {
    form[name].addEventListener("input", function () {
      setInvalid(form[name], false);
      if (name === "email" || name === "phone") {
        setInvalid(form.email, false);
        setInvalid(form.phone, false);
      }
    });
  });

  // ───────── add to calendar ─────────
  // One button opens a short list: Apple Calendar (the calendar file in
  // assets/calendar/, which iPhones add straight to Calendar), Google and
  // Outlook, each with the event filled in, ready to save.
  var ua = navigator.userAgent;
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var calBtn = $("#calBtn");
  var calMenu = $("#calMenu");

  function ymd(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  }
  function isoDay(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function query(params) {
    return Object.keys(params).map(function (k) {
      return k + "=" + encodeURIComponent(params[k]);
    }).join("&");
  }

  function calendarLinks() {
    var dayAfter = new Date(weddingDay.getTime());
    dayAfter.setDate(dayAfter.getDate() + 1);
    var title = t("icsTitle");
    var details = t("icsDesc");
    var where = W.place[lang];
    var google = "https://calendar.google.com/calendar/render?" + query({
      action: "TEMPLATE",
      text: title,
      dates: ymd(weddingDay) + "/" + ymd(dayAfter),
      details: details,
      location: where,
    });
    var outlook = "https://outlook.live.com/calendar/0/deeplink/compose?" + query({
      path: "/calendar/action/compose",
      rru: "addevent",
      subject: title,
      startdt: isoDay(weddingDay),
      enddt: isoDay(dayAfter),
      allday: "true",
      body: details,
      location: where,
    });
    return {
      ics: "assets/calendar/anthony-alice-" + lang + ".ics",
      google: google,
      outlook: outlook,
    };
  }

  function setCalendarLinks() {
    var links = calendarLinks();
    $("#calApple").href = links.ics;
    $("#calGoogle").href = links.google;
    $("#calOutlook").href = links.outlook;
  }

  function toggleCalMenu() {
    var open = calMenu.hidden;
    calMenu.hidden = !open;
    calBtn.setAttribute("aria-expanded", String(open));
  }
  calBtn.addEventListener("click", toggleCalMenu);

  // Apple Calendar: an iPhone or iPad offers to add the file to Calendar;
  // a computer downloads it (it opens in Calendar).
  // Inside the Claude preview neither works: the preview shows .ics files as
  // plain text and won't download them. There, the link shows a note instead.
  var calApple = $("#calApple");
  var calNote = $("#calNote");
  if (!isIOS) calApple.setAttribute("download", "anthony-alice-save-the-date.ics");
  calApple.addEventListener("click", function (ev) {
    var inPreview = window.top !== window.self || (window.claude && typeof window.claude.use === "function");
    if (!inPreview) return;
    ev.preventDefault();
    calNote.hidden = false;
  });

  // ───────── background music ─────────
  // The music starts when the guest taps the envelope open (that tap is
  // also what lets the browser play sound). Without the envelope it starts
  // on the guest's first tap, click or key press. The note button turns it
  // off and on.
  var music = window.createWeddingMusic(W.music);
  var musicBtn = $("#musicBtn");
  if (music) {
    musicBtn.hidden = false;
    var guestMuted = false;
    var resumeOnShow = false;
    var gestures = ["pointerdown", "pointerup", "touchend", "keydown", "click"];

    var syncButton = function () {
      musicBtn.setAttribute("aria-pressed", String(music.isPlaying()));
    };
    music.onChange(syncButton);

    var onGesture = function (ev) {
      if (musicBtn.contains(ev.target)) return; // the button handles its own clicks
      if (guestMuted || music.isPlaying()) {
        stopWaiting();
        return;
      }
      music.start().then(function (ok) {
        if (ok) stopWaiting();
        syncButton();
      });
    };
    var stopWaiting = function () {
      gestures.forEach(function (type) {
        document.removeEventListener(type, onGesture, true);
      });
    };

    var waitForGesture = function () {
      gestures.forEach(function (type) {
        document.addEventListener(type, onGesture, true);
      });
    };

    if (gate && envelope) {
      envelope.addEventListener("click", function () {
        if (guestMuted || music.isPlaying()) return;
        music.start().then(function (ok) {
          if (!ok) waitForGesture(); // the browser still said no: try again on the next tap
          syncButton();
        });
      });
    } else {
      waitForGesture();
    }
    syncButton();

    musicBtn.addEventListener("click", function () {
      stopWaiting();
      if (music.isPlaying()) {
        music.stop();
        guestMuted = true;
        syncButton();
        return;
      }
      guestMuted = false;
      music.start().then(syncButton);
    });

    // pause while the tab is hidden, pick up again when the guest comes back
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && music.isPlaying()) {
        music.stop();
        resumeOnShow = true;
      } else if (!document.hidden && resumeOnShow) {
        resumeOnShow = false;
        music.start().then(syncButton);
      }
      syncButton();
    });
  }

  applyLang();
})();
