/* =========================================================
   Angel Herrera — landing interactions
   ========================================================= */
(function () {
  "use strict";

  var SITE = {
    email: "kromiaxlab@proton.me"
  };

  var $ = function (selector, scope) {
    return (scope || document).querySelector(selector);
  };
  var $$ = function (selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme (light / dark) ---------- */
  var root = document.documentElement;
  var themeToggle = $("#theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

  function getTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", dark ? "dark" : "light");
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#0b1522" : "#f5f2ec");
    if (colorSchemeMeta) colorSchemeMeta.setAttribute("content", dark ? "dark" : "light");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(dark));
      var label = dark ? "Activar modo claro" : "Activar modo oscuro";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }
    if (persist) {
      try {
        localStorage.setItem("angel-theme", dark ? "dark" : "light");
      } catch (error) {}
    }
  }

  if (themeToggle) {
    applyTheme(getTheme(), false);
    themeToggle.addEventListener("click", function () {
      applyTheme(getTheme() === "dark" ? "light" : "dark", true);
    });
  }

  if (window.matchMedia) {
    var themeMedia = window.matchMedia("(prefers-color-scheme: dark)");
    var onThemeMediaChange = function (event) {
      var saved = null;
      try {
        saved = localStorage.getItem("angel-theme");
      } catch (error) {}
      if (!saved) applyTheme(event.matches ? "dark" : "light", false);
    };
    if (themeMedia.addEventListener) {
      themeMedia.addEventListener("change", onThemeMediaChange);
    } else if (themeMedia.addListener) {
      themeMedia.addListener(onThemeMediaChange);
    }
  }

  /* ---------- Footer year ---------- */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Toast ---------- */
  var toastEl = $("#toast");
  var toastTimer;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("show");
    }, 4800);
  }

  /* ---------- Header + active nav ---------- */
  var header = $("#site-header");
  var navLinks = $$(".nav-link, .nav-cta");
  var navSections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      var section = id ? $(id) : null;
      return section ? { id: id.slice(1), section: section, link: link } : null;
    })
    .filter(Boolean);

  function setActive(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("scrolled", y > 12);

      var current = "";
      navSections.forEach(function (item) {
        var top = item.section.getBoundingClientRect().top + y;
        if (top - 150 <= y) current = item.id;
      });

      if (
        window.innerHeight + y >=
        document.documentElement.scrollHeight - 80
      ) {
        current = "contacto";
      }

      setActive(current);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuToggle = $("#menu-toggle");
  var siteNav = $("#site-nav");

  function closeMenu() {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    siteNav.classList.remove("is-open");
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
      siteNav.classList.toggle("is-open", !isOpen);
    });

    $$("a", siteNav).forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (menuToggle.getAttribute("aria-expanded") !== "true") return;
      if (siteNav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Certification filters ---------- */
  var filterButtons = $$(".filter-btn");
  var certCards = $$(".cert-card");
  var certCount = $("#cert-count");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter") || "all";
      var shown = 0;

      filterButtons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn === button));
      });

      certCards.forEach(function (card) {
        var visible = filter === "all" || card.getAttribute("data-cat") === filter;
        card.classList.toggle("is-hidden", !visible);
        if (visible) {
          card.classList.add("is-visible");
          shown += 1;
        }
      });

      if (certCount) {
        certCount.textContent =
          shown === 1
            ? "Mostrando 1 certificación"
            : "Mostrando " + shown + " certificaciones";
      }
    });
  });

  /* ---------- Copy email ---------- */
  var copyButton = $("#copy-email");

  function fallbackCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var email = copyButton.getAttribute("data-email") || SITE.email;

      function done() {
        toast("Correo copiado: " + email);
      }
      function failed() {
        toast("No se pudo copiar. Escríbeme a " + email);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done).catch(function () {
          fallbackCopy(email) ? done() : failed();
        });
      } else {
        fallbackCopy(email) ? done() : failed();
      }
    });
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = $$(".faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Contact form (mailto, no backend) ---------- */
  var form = $("#contact-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var data = new FormData(form);
      var name = String(data.get("name") || "").trim();
      var email = String(data.get("email") || "").trim();
      var need = String(data.get("need") || "").trim();
      var message = String(data.get("message") || "").trim();

      var subject = "Proyecto de " + name + " — " + need;
      var body =
        "Hola Angel,\n\n" +
        message +
        "\n\n---\n" +
        "Nombre: " + name + "\n" +
        "Email: " + email + "\n" +
        "Necesidad: " + need + "\n\n" +
        "Enviado desde la web de Angel Herrera";

      var mailto =
        "mailto:" +
        SITE.email +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      window.location.href = mailto;
      toast(
        "He abierto tu cliente de correo con el mensaje listo. Si no se abre, escribe a " +
          SITE.email
      );
    });
  }
})();
