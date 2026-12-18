"use strict";

/**
 * Sachin M Portfolio — Main Script
 * Organised into focused initializers for theme, navigation, scroll progress,
 * clipboard copy, form validation, scroll reveal, and footer year.
 */

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileMenu();
  initScrollProgress();
  initScrollSpy();
  initCopyEmail();
  initContactForm();
  initScrollReveal();
  initFooterYear();
});

/* ==========================================================================
   1. THEME TOGGLE (CHARCOAL DARK DEFAULT / WARM IVORY LIGHT)
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const storageKey = "sachin-portfolio-theme";

  const savedTheme = localStorage.getItem(storageKey);
  const initialTheme = savedTheme === "light" ? "light" : "dark";

  applyTheme(initialTheme);

  if (!toggleBtn) return;

  toggleBtn.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(storageKey, next);
  });

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggleBtn) {
      const label = theme === "dark" ? "Switch to warm ivory theme" : "Switch to charcoal dark theme";
      toggleBtn.setAttribute("aria-label", label);
    }
  }
}

/* ==========================================================================
   2. MOBILE NAVIGATION DRAWER
   ========================================================================== */
function initMobileMenu() {
  const header = document.getElementById("top");
  const menuBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!header || !menuBtn || !drawer) return;

  const drawerLinks = drawer.querySelectorAll(".mobile-nav-link");

  function setDrawerOpen(isOpen, restoreFocus = false) {
    drawer.hidden = !isOpen;
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");

    if (isOpen && drawerLinks.length) {
      drawerLinks[0].focus();
    } else if (!isOpen && restoreFocus) {
      menuBtn.focus();
    }
  }

  menuBtn.addEventListener("click", () => {
    const isCurrentlyOpen = !drawer.hidden;
    setDrawerOpen(!isCurrentlyOpen);
  });

  drawerLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (!drawer.hidden && !header.contains(event.target)) {
      setDrawerOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) {
      setDrawerOpen(false, true);
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768 && !drawer.hidden) {
      setDrawerOpen(false);
    }
  });
}

/* ==========================================================================
   3. HEADER SCROLL ELEVATION & PROGRESS BAR
   ========================================================================== */
function initScrollProgress() {
  const header = document.getElementById("top");
  const progressBar = document.getElementById("scroll-progress");
  if (!header && !progressBar) return;

  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (progressBar) {
      const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${percent}%`;
    }
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();
}

/* ==========================================================================
   4. ACTIVE NAVIGATION LINK HIGHLIGHTING (SCROLL SPY + ARIA-CURRENT)
   ========================================================================== */
function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link, .mobile-nav-link");
  if (!sections.length || !navLinks.length) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", matches);
      if (matches) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    },
    {
      rootMargin: "-30% 0px -60% 0px",
      threshold: 0,
    }
  );

  sections.forEach((section) => observer.observe(section));

  window.addEventListener(
    "scroll",
    () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        const lastSection = sections[sections.length - 1];
        if (lastSection) setActiveLink(lastSection.id);
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   5. COPY EMAIL TO CLIPBOARD
   ========================================================================== */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const emailLink = document.getElementById("email-address");
  if (!copyBtn || !emailLink) return;

  let resetTimer;

  copyBtn.addEventListener("click", async () => {
    const spanEl = emailLink.querySelector("span");
    const email = (spanEl ? spanEl.textContent : emailLink.textContent).trim();

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        fallbackCopy(email);
      }
      copyBtn.textContent = "Copied!";
    } catch {
      copyBtn.textContent = "Copy failed";
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 2000);
  });

  function fallbackCopy(text) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "absolute";
    helper.style.left = "-9999px";
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    document.body.removeChild(helper);
  }
}

/* ==========================================================================
   6. CONTACT FORM VALIDATION & ACCESSIBLE ERROR FOCUS
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const statusEl = document.getElementById("form-status");
  if (!form || !statusEl) return;

  const fields = [
    {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
      validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
    },
    {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "" : "Please enter a valid email address.",
    },
    {
      input: document.getElementById("subject"),
      error: document.getElementById("subject-error"),
      validate: (val) => (val.trim().length >= 3 ? "" : "Please enter a brief subject."),
    },
    {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate: (val) =>
        val.trim().length >= 10 ? "" : "Please write a message of at least 10 characters.",
    },
  ];

  fields.forEach(({ input, error, validate }) => {
    if (!input) return;
    input.addEventListener("input", () => {
      if (input.classList.contains("is-invalid")) {
        const message = validate(input.value);
        setFieldError(input, error, message);
      }
    });
  });

  form.addEventListener("submit", async (event) => {
  event.preventDefault();

  let firstInvalidInput = null;

  fields.forEach(({ input, error, validate }) => {
    if (!input) return;
    const message = validate(input.value);
    setFieldError(input, error, message);

    if (message && !firstInvalidInput) {
      firstInvalidInput = input;
    }
  });

  if (firstInvalidInput) {
    showFormStatus("Please fix the highlighted fields before submitting.", "error");
    firstInvalidInput.focus();
    return;
  }

  const senderName = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  const scriptURL = "https://script.google.com/macros/s/AKfycbxZPzw-P4CT--plSYonBz04vydRCsm_RRjd-2BEiuL2n-6Rf4BCz7QtV8qJ3ZbK-RMo/exec";

  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  showFormStatus("Submitting your message...", "success");

  try {
    await fetch(scriptURL, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        name: senderName,
        email: email,
        subject: subject,
        message: message
      })
    });

    showFormStatus(
      "Your message has been sent. Please allow a moment for it to appear in the contact sheet.",
      "success"
    );

    form.reset();

    fields.forEach(({ input, error }) => {
      if (input) setFieldError(input, error, "");
    });

  } catch (error) {
    showFormStatus(
      "Submission could not be completed. Please try again.",
      "error"
    );
    console.error("Contact form error:", error);

  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

  function setFieldError(input, errorEl, message) {
    const hasError = Boolean(message);
    input.classList.toggle("is-invalid", hasError);
    input.setAttribute("aria-invalid", String(hasError));
    if (errorEl) errorEl.textContent = message;
  }

  function showFormStatus(text, type) {
    statusEl.hidden = false;
    statusEl.textContent = text;
    statusEl.className = `form-status is-${type}`;
  }
}

/* ==========================================================================
   7. SCROLL REVEAL ANIMATION
   ========================================================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("js-ready");

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   8. DYNAMIC FOOTER YEAR
   ========================================================================== */
function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
