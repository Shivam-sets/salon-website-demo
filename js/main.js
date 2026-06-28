/* =========================================================
   SALORIA — interactions & scroll animation
   GSAP + ScrollTrigger, with graceful fallbacks
   ========================================================= */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined";

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Reveal helper: force everything visible (fallback) ---------- */
  function showAll() {
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    document.querySelectorAll("[data-clip]").forEach((el) => {
      el.style.clipPath = "none";
    });
    document.querySelectorAll("[data-count]").forEach(setCounterFinal);
  }

  function setCounterFinal(el) {
    const target = parseFloat(el.getAttribute("data-count")) || 0;
    el.textContent = formatCount(target, el.getAttribute("data-suffix") || "");
  }
  function formatCount(value, suffix) {
    return Math.round(value) + suffix;
  }

  /* =========================================================
     NAVIGATION (sticky state + hide on scroll-down)
     ========================================================= */
  const nav = document.getElementById("nav");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    if (nav) {
      nav.classList.toggle("is-stuck", y > 12);
      const menuOpen = document.getElementById("mobileMenu")?.classList.contains("open");
      if (!menuOpen) {
        if (y > lastY && y > 420) nav.classList.add("is-hidden");
        else nav.classList.remove("is-hidden");
      }
    }
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* =========================================================
     MOBILE MENU
     ========================================================= */
  const burger = document.getElementById("burger");
  const menu = document.getElementById("mobileMenu");
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle("open", open);
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger?.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  document.querySelectorAll(".mob-link").forEach((l) =>
    l.addEventListener("click", () => setMenu(false))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* =========================================================
     SMOOTH ANCHOR SCROLL (with fixed-header offset)
     ========================================================= */
  const HEADER_OFFSET = 86;
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
      history.replaceState(null, "", id);
    });
  });

  /* =========================================================
     FAQ ACCORDION
     ========================================================= */
  document.querySelectorAll("#faq .acc-item").forEach((item) => {
    const trigger = item.querySelector(".acc-trigger");
    trigger?.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      // close siblings (single-open accordion)
      item.parentElement.querySelectorAll(".acc-item.open").forEach((sib) => {
        if (sib !== item) {
          sib.classList.remove("open");
          sib.querySelector(".acc-trigger")?.setAttribute("aria-expanded", "false");
        }
      });
      item.classList.toggle("open", !isOpen);
      trigger.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  /* =========================================================
     BOOKING FORM — validation + visual success
     ========================================================= */
  const form = document.getElementById("bookingForm");
  if (form) {
    const status = document.getElementById("formStatus");
    const submitBtn = document.getElementById("bookingSubmit");
    const label = submitBtn?.querySelector(".btn-label");

    const validators = {
      "bf-firstname": (v) => (v.trim().length >= 2 ? "" : "Enter your first name."),
      "bf-lastname": (v) => (v.trim().length >= 1 ? "" : "Enter your last name."),
      "bf-email": (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email."),
      "bf-phone": (v) => (/[\d][\d\s()+-]{6,}/.test(v.trim()) ? "" : "Enter a valid phone number."),
      "bf-service": (v) => (v ? "" : "Please choose a service."),
      "bf-msg": (v) => (v.trim().length >= 2 ? "" : "Add a short message."),
    };

    function validateField(id) {
      const el = document.getElementById(id);
      if (!el) return true;
      const msg = validators[id](el.value);
      const errEl = form.querySelector('[data-for="' + id + '"]');
      el.classList.toggle("invalid", !!msg);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (errEl) errEl.textContent = msg;
      return !msg;
    }

    Object.keys(validators).forEach((id) => {
      const el = document.getElementById(id);
      el?.addEventListener("blur", () => validateField(id));
      el?.addEventListener("input", () => {
        if (el.classList.contains("invalid")) validateField(id);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = Object.keys(validators).map(validateField).every(Boolean);
      if (!ok) {
        if (status) {
          status.textContent = "Please fix the highlighted fields.";
          status.style.color = "var(--brick)";
        }
        form.querySelector(".invalid")?.focus();
        return;
      }
      // visual-only submit
      if (submitBtn) submitBtn.disabled = true;
      if (label) label.innerHTML = '<span class="spinner inline-block align-[-2px]"></span> Sending…';
      if (status) status.textContent = "";

      setTimeout(() => {
        form.reset();
        if (label) label.textContent = "Submit Form";
        if (submitBtn) submitBtn.disabled = false;
        if (status) {
          status.textContent = "✓ Thank you! We’ll confirm your appointment within one business hour.";
          status.style.color = "var(--espresso)";
        }
      }, 1300);
    });
  }

  /* =========================================================
     CURSOR GLOW — a soft, slowly-pulsing brand-red glow that
     follows the cursor smoothly
     ========================================================= */
  (function cursorGlow() {
    if (prefersReduced) return;
    if (window.matchMedia("(pointer: coarse)").matches) return; // skip touch

    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    glow.setAttribute("aria-hidden", "true");
    glow.innerHTML = '<span class="cursor-glow__core"></span>';
    document.body.appendChild(glow);

    let tx = window.innerWidth / 2,
      ty = window.innerHeight / 2,
      x = tx,
      y = ty;

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      glow.classList.add("is-on");
    });
    document.addEventListener("mouseleave", function () {
      glow.classList.remove("is-on");
    });

    (function loop() {
      x += (tx - x) * 0.15; // smooth, gently trailing follow
      y += (ty - y) * 0.15;
      glow.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      requestAnimationFrame(loop);
    })();
  })();

  /* =========================================================
     HERO VIDEO — respect reduced motion (pause, show poster)
     ========================================================= */
  var heroVideo = document.querySelector(".hero-video");
  if (heroVideo && prefersReduced) {
    try {
      heroVideo.removeAttribute("autoplay");
      heroVideo.removeAttribute("loop");
      heroVideo.pause();
    } catch (e) {}
  }

  /* =========================================================
     ANIMATION — reduced motion / no GSAP fallbacks
     ========================================================= */
  if (prefersReduced || !hasGSAP) {
    showAll();
    return;
  }

  const gsap = window.gsap;
  gsap.registerPlugin(ScrollTrigger);
  const EASE = "power3.out";

  /* ---- Hero video: smooth-scroll clip-path reveal (ported from the React/framer-motion component) ---- */
  (function heroReveal() {
    const section = document.querySelector(".hero-section");
    if (!section) return;
    const frame = section.querySelector(".hero-frame");
    const video = section.querySelector(".hero-video");
    const content = section.querySelector(".hero-content");
    if (!frame || !video) return;

    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const dist = mobile ? 360 : 620;
    const s = { i: 20, r: 30, sc: 1.12 };

    gsap.to(s, {
      i: 0,
      r: 0,
      sc: 1.03,
      ease: "none",
      scrollTrigger: { trigger: section, start: "top top", end: "+=" + dist, scrub: 0.5 },
      onUpdate: function () {
        frame.style.clipPath = "inset(" + s.i + "px round " + s.r + "px)";
        video.style.transform = "scale(" + s.sc + ")";
      },
    });

    if (content) {
      gsap.to(content, {
        opacity: 0,
        y: -40,
        ease: "none",
        scrollTrigger: { trigger: section, start: "top top", end: "+=" + dist * 0.7, scrub: 0.5 },
      });
    }
  })();

  /* ---- Reveal batches (fade + directional / scale) ---- */
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.95,
        ease: EASE,
        stagger: 0.09,
        overwrite: true,
      }),
  });

  /* ---- Clip-path image reveals ---- */
  ScrollTrigger.batch("[data-clip]", {
    start: "top 90%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        clipPath: "inset(0 0 0% 0)",
        duration: 1.15,
        ease: EASE,
        stagger: 0.12,
      }),
  });

  /* ---- Parallax (translate the inner image) ---- */
  document.querySelectorAll("[data-parallax]").forEach((el) => {
    const img = el.querySelector("img") || el;
    const amount = parseFloat(el.getAttribute("data-parallax")) || 0.1;
    gsap.fromTo(
      img,
      { yPercent: -amount * 100 },
      {
        yPercent: amount * 100,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      }
    );
  });

  /* ---- Count-up stats ---- */
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = parseFloat(el.getAttribute("data-count")) || 0;
    const suffix = el.getAttribute("data-suffix") || "";
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = formatCount(obj.v, suffix);
          },
        }),
    });
  });

  /* ---- Service-card image: subtle settle on reveal already covered ---- */

  /* ---- Big ticker speed tie to scroll (gentle) ---- */
  // (CSS animates the ticker continuously; nothing needed here.)

  /* ---- Refresh after assets load so triggers measure correctly ---- */
  window.addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
