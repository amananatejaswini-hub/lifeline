/* ==========================================================================
   LIFELINE Shared Page Layout Controller (Phase 2+)
   Handles: Low-bandwidth mode persistence, EN/TE/HI preference persistence,
            mobile nav drawer, and dynamic header auth buttons across pages.
   ========================================================================== */

(function () {
  "use strict";

  const auth = window.LIFELINE_AUTH;
  if (!auth) return;

  const isInsidePages = window.location.pathname.replace(/\\/g, "/").includes("/pages/");
  const homeHref = isInsidePages ? "../index.html" : "index.html";
  const pagePrefix = isInsidePages ? "" : "pages/";

  function applyPrefs() {
    const prefs = auth.getPrefs();
    document.body.classList.toggle("low-bandwidth", Boolean(prefs.lowBandwidth));
    const bwBtn = document.getElementById("bandwidthToggle");
    if (bwBtn) {
      bwBtn.setAttribute("aria-pressed", String(Boolean(prefs.lowBandwidth)));
      bwBtn.textContent = prefs.lowBandwidth ? "Low-Bandwidth: On" : "Low-Bandwidth: Off";
    }
    const lang = prefs.lang || "en";
    document.documentElement.lang = lang;
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    if (window.LIFELINE_I18N && window.LIFELINE_I18N[lang]) {
      const dict = window.LIFELINE_I18N[lang];
      document.querySelectorAll("[data-i18n]").forEach((node) => {
        const key = node.getAttribute("data-i18n");
        if (dict[key]) node.textContent = dict[key];
      });
      if (bwBtn && dict.lowBandwidthOn && dict.lowBandwidthOff) {
        bwBtn.textContent = prefs.lowBandwidth ? dict.lowBandwidthOn : dict.lowBandwidthOff;
      }
    }
    if (typeof window.LIFELINE_ON_LANG_CHANGE === "function") {
      window.LIFELINE_ON_LANG_CHANGE(lang);
    }
  }

  function renderHeaderAuth() {
    const navActions = document.getElementById("navActions");
    const mobileActions = document.getElementById("mobileDrawerActions");
    const user = auth.getCurrentUser();

    if (user) {
      const shortName = user.fullName.split(" ")[0];
      const safeName = auth.escapeHtml(shortName);
      if (navActions) {
        navActions.innerHTML = `
          <a href="${pagePrefix}user-dashboard.html" class="header-user-chip" title="Open Dashboard">
            <span>${safeName}</span>
          </a>
          <button type="button" class="btn btn-outline-light btn-sm" data-action="logout">Log Out</button>
        `;
      }
      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="${pagePrefix}user-dashboard.html" class="btn btn-primary btn-sm">Dashboard</a>
          <button type="button" class="btn btn-outline-light btn-sm" data-action="logout">Log Out</button>
        `;
      }
    } else {
      if (navActions) {
        navActions.innerHTML = `
          <a href="${pagePrefix}login.html" class="btn btn-ghost btn-sm">Log In</a>
          <a href="${pagePrefix}register.html" class="btn btn-primary btn-sm">Register</a>
        `;
      }
      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="${pagePrefix}login.html" class="btn btn-outline-light btn-sm">Log In</a>
          <a href="${pagePrefix}register.html" class="btn btn-primary btn-sm">Register</a>
        `;
      }
    }
  }

  function bindControls() {
    const bwBtn = document.getElementById("bandwidthToggle");
    if (bwBtn) {
      bwBtn.addEventListener("click", () => {
        const next = !auth.getPrefs().lowBandwidth;
        auth.savePrefs({ lowBandwidth: next });
        applyPrefs();
      });
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        auth.savePrefs({ lang: btn.getAttribute("data-lang") });
        applyPrefs();
      });
    });

    const menuBtn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    document.addEventListener("click", (event) => {
      const logoutBtn = event.target.closest("[data-action='logout']");
      if (logoutBtn) {
        auth.logout();
        auth.showToast("You have been logged out safely.", "success");
        setTimeout(() => {
          window.location.href = homeHref;
        }, 350);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyPrefs();
    renderHeaderAuth();
    bindControls();
  });

  window.LIFELINE_LAYOUT = { refreshAuth: renderHeaderAuth, applyPrefs };
})();
