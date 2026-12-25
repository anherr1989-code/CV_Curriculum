/* ============================================================
   Angel Herrera — 3D landing interactions
   Pointer parallax, scroll state, reveal, tilt, carousel,
   copy, form and navigation.
   ============================================================ */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- Pointer driven CSS variables ---------- */
  var pointerRaf = null;
  var pointerState = { mx: 0, my: 0, px: 50, py: 30 };

  function applyPointer() {
    pointerRaf = null;
    root.style.setProperty("--mx", pointerState.mx.toFixed(3));
    root.style.setProperty("--my", pointerState.my.toFixed(3));
    root.style.setProperty("--px", pointerState.px.toFixed(2) + "%");
    root.style.setProperty("--py", pointerState.py.toFixed(2) + "%");
  }

  window.addEventListener(
    "pointermove",
    function (event) {
      pointerState.mx = (event.clientX / window.innerWidth) * 2 - 1;
      pointerState.my = (event.clientY / window.innerHeight) * 2 - 1;
      pointerState.px = (event.clientX / window.innerWidth) * 100;
      pointerState.py = (event.clientY / window.innerHeight) * 100;
      if (!pointerRaf) pointerRaf = window.requestAnimationFrame(applyPointer);
    },
    { passive: true }
  );

  /* ---------- Header, progress and scene depth ---------- */
  var header = document.getElementById("site-header");
  var progressBar = document.getElementById("scroll-progress");
  var scrollRaf = null;

  function applyScroll() {
    scrollRaf = null;
    var y = window.scrollY || window.pageYOffset;
    var viewport = window.innerHeight || 1;
    var docHeight = document.documentElement.scrollHeight - viewport;
    var progress = docHeight > 0 ? Math.min(1, y / docHeight) : 0;
    var heroProgress = Math.min(1, y / viewport);

    root.style.setProperty("--scroll", heroProgress.toFixed(3));
    if (progressBar) progressBar.style.width = (progress * 100).toFixed(2) + "%";
    if (header) header.classList.toggle("is-stuck", y > 24);
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollRaf) scrollRaf = window.requestAnimationFrame(applyScroll);
    },
    { passive: true }
  );
  applyScroll();

  /* ---------- Reveal on scroll ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealables.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealables.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealables.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Active navigation link ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = Array.prototype.slice
    .call(document.querySelectorAll("main section[id]"))
    .filter(function (section) {
      return navLinks.some(function (link) {
        return link.getAttribute("href") === "#" + section.id;
      });
    });

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
          });
        });
      },
      { rootMargin: "-42% 0px -52% 0px" }
    );
    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("pointerdown", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });
  }

  /* ---------- 3D tilt cards ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    document.querySelectorAll("[data-tilt]").forEach(function (el) {
      var max = parseFloat(el.getAttribute("data-tilt")) || 6;

      el.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        var rect = el.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty("--rx", (-py * max).toFixed(2) + "deg");
        el.style.setProperty("--ry", (px * max).toFixed(2) + "deg");
        el.style.setProperty("--gx", ((px + 0.5) * 100).toFixed(1) + "%");
        el.style.setProperty("--gy", ((py + 0.5) * 100).toFixed(1) + "%");
      });

      var reset = function () {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      };

      el.addEventListener("pointerleave", reset);
      el.addEventListener("pointercancel", reset);
    });
  }

  /* ---------- Certifications carousel ---------- */
  var carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    var cards = Array.prototype.slice.call(carousel.querySelectorAll("[data-cert]"));
    var currentEl = document.querySelector("[data-carousel-current]");
    var totalEl = document.querySelector("[data-carousel-total]");
    var countEl = document.getElementById("cert-count");
    var filterBar = document.querySelector(".filter-bar");
    var prevBtn = document.querySelector("[data-carousel-prev]");
    var nextBtn = document.querySelector("[data-carousel-next]");

    var list = cards.slice();
    var active = 0;
    var layoutRaf = null;

    function pad(value) {
      return value < 10 ? "0" + value : String(value);
    }

    function updateCounters() {
      if (currentEl) currentEl.textContent = pad(active + 1);
      if (totalEl) totalEl.textContent = pad(list.length);
      if (countEl) {
        countEl.textContent =
          list.length === 1
            ? "Mostrando 1 certificación"
            : "Mostrando " + list.length + " certificaciones";
      }
    }

    function render() {
      layoutRaf = null;
      if (!list.length) return;

      var wrap = carousel.parentElement;
      var flat = list.length <= 3;
      if (wrap) wrap.classList.toggle("is-flat", flat);

      var width = cards[0].offsetWidth || 280;
      var viewport = carousel.clientWidth || window.innerWidth;
      var compact = viewport < 720;
      var stepX = width * (compact ? 0.86 : 1);
      var depth = width * 0.48;
      var maxDistance = 2;
      var indexMap = new Map();
      list.forEach(function (card, index) {
        indexMap.set(card, index);
      });

      cards.forEach(function (card) {
        var index = indexMap.get(card);

        if (index === undefined) {
          card.classList.add("is-hidden");
          card.style.opacity = "0";
          card.style.pointerEvents = "none";
          card.setAttribute("aria-hidden", "true");
          return;
        }

        card.classList.remove("is-hidden");
        card.removeAttribute("aria-hidden");

        if (flat) {
          card.style.transform = "";
          card.style.opacity = "";
          card.style.zIndex = "";
          card.style.pointerEvents = "";
          card.classList.remove("is-active");
          return;
        }

        var d = index - active;
        var total = list.length;
        if (total > 2) {
          if (d > total / 2) d -= total;
          if (d < -total / 2) d += total;
        }
        var distance = Math.abs(d);
        var offstage = distance > maxDistance;
        var x = d * stepX;
        var z = -distance * depth;
        var rotate = Math.max(-46, Math.min(46, -d * 24));
        var scale = 1 - Math.min(distance * 0.07, 0.22);

        card.style.transform =
          "translate(-50%, -50%) translateX(" + x + "px) translateZ(" + z + "px) rotateY(" + rotate + "deg) scale(" + scale + ")";
        card.style.opacity = offstage ? "0" : String(1 - distance * 0.28);
        card.style.zIndex = String(100 - distance);
        card.style.pointerEvents = offstage ? "none" : "auto";
        card.classList.toggle("is-active", d === 0);
      });

      updateCounters();
    }

    function requestRender() {
      if (!layoutRaf) layoutRaf = window.requestAnimationFrame(render);
    }

    function go(direction) {
      if (list.length < 2) return;
      active = (active + direction + list.length) % list.length;
      requestRender();
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { go(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(1); });

    carousel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { event.preventDefault(); go(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); go(1); }
      if (event.key === "Home") { event.preventDefault(); active = 0; requestRender(); }
      if (event.key === "End") { event.preventDefault(); active = list.length - 1; requestRender(); }
    });

    /* Focus a side card by clicking it; swipe on touch. */
    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        var index = list.indexOf(card);
        if (index === -1 || index === active) return;
        active = index;
        requestRender();
      });
    });

    var dragStart = null;
    carousel.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragStart = { x: event.clientX, y: event.clientY, moved: false };
      var stage = carousel.querySelector("[data-stage]");
      if (stage) stage.classList.add("is-dragging");
    });

    carousel.addEventListener("pointermove", function (event) {
      if (!dragStart) return;
      if (Math.abs(event.clientX - dragStart.x) > 8) dragStart.moved = true;
    });

    function endDrag(event) {
      var stage = carousel.querySelector("[data-stage]");
      if (stage) stage.classList.remove("is-dragging");
      if (!dragStart) return;
      var dx = event.clientX - dragStart.x;
      var dy = event.clientY - dragStart.y;
      dragStart = null;
      if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    }

    carousel.addEventListener("pointerup", endDrag);
    carousel.addEventListener("pointercancel", function () {
      var stage = carousel.querySelector("[data-stage]");
      if (stage) stage.classList.remove("is-dragging");
      dragStart = null;
    });

    if (filterBar) {
      filterBar.addEventListener("click", function (event) {
        var button = event.target.closest(".filter-btn");
        if (!button) return;
        var filter = button.getAttribute("data-filter");

        filterBar.querySelectorAll(".filter-btn").forEach(function (other) {
          other.setAttribute("aria-pressed", String(other === button));
        });

        list = filter === "all"
          ? cards.slice()
          : cards.filter(function (card) { return card.getAttribute("data-cat") === filter; });

        active = 0;
        requestRender();
      });
    }

    window.addEventListener("resize", requestRender);
    if ("ResizeObserver" in window) {
      new ResizeObserver(requestRender).observe(carousel);
    }

    /* Wait for fonts so card width is final. */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(requestRender);
    }
    requestRender();
  }

  /* ---------- Copy email + toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3200);
  }

  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      var done = function () {
        copyBtn.classList.add("is-done");
        showToast("Correo copiado: " + email);
        window.setTimeout(function () { copyBtn.classList.remove("is-done"); }, 2200);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(done).catch(function () {
          showToast("No se pudo copiar. Escribe a " + email);
        });
        return;
      }

      var input = document.createElement("textarea");
      input.value = email;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        done();
      } catch (error) {
        showToast("No se pudo copiar. Escribe a " + email);
      }
      document.body.removeChild(input);
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function fieldOf(input) {
      return input.closest(".field");
    }

    function setError(input, hasError) {
      var field = fieldOf(input);
      if (field) field.classList.toggle("has-error", hasError);
      input.setAttribute("aria-invalid", String(hasError));
    }

    form.addEventListener("input", function (event) {
      if (event.target.matches("input, select, textarea")) setError(event.target, false);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = form.querySelector("#name");
      var email = form.querySelector("#email");
      var need = form.querySelector("#need");
      var message = form.querySelector("#message");
      var invalid = [];

      if (!name.value.trim() || name.value.trim().length < 2) invalid.push(name);
      if (!emailPattern.test(email.value.trim())) invalid.push(email);
      if (!need.value) invalid.push(need);
      if (message.value.trim().length < 10) invalid.push(message);

      [name, email, need, message].forEach(function (input) {
        setError(input, invalid.indexOf(input) !== -1);
      });

      if (invalid.length) {
        invalid[0].focus();
        showToast("Revisa los campos marcados");
        return;
      }

      var subject = "Proyecto — " + need.value;
      var body = [
        "Hola Angel,",
        "",
        message.value.trim(),
        "",
        "—",
        name.value.trim(),
        email.value.trim()
      ].join("\n");

      window.location.href =
        "mailto:kromiaxlab@proton.me?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      showToast("Abriendo tu cliente de correo…");
    });
  }

  /* ---------- Year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Graceful degradation ----------
     If the Three.js module never boots (offline, blocked CDN, no WebGL),
     hide the empty canvas and let the CSS gradients carry the scene. */
  var sceneCanvas = document.getElementById("scene");
  if (sceneCanvas) {
    window.setTimeout(function () {
      if (sceneCanvas.dataset.ready === "true") return;
      if (document.documentElement.classList.contains("no-webgl")) return;
      document.documentElement.classList.add("no-webgl");
    }, 6000);
  }
})();
