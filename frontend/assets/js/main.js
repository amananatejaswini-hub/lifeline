/* ==========================================================================
   LIFELINE Landing Page Interactions (Phase 1)
   Handles:
     1. Language switcher (English / Telugu / Hindi)
     2. Low-bandwidth accessibility toggle
     3. Mobile navigation drawer
     4. Dynamic rendering of Featured Emergency Guidance cards
     5. Dynamic rendering & category filtering of Nearby Resources preview
     6. Accessible Modal for Emergency Details & Phase 2–9 Roadmap Previews
   ========================================================================== */

(function () {
  "use strict";

  const state = {
    lang: "en",
    resourceFilter: "all",
    lowBandwidth: false
  };

  const els = {
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    mobileDrawer: document.getElementById("mobileDrawer"),
    bandwidthBtn: document.getElementById("bandwidthToggle"),
    langButtons: document.querySelectorAll(".lang-btn"),
    emergencyGrid: document.getElementById("featuredEmergencyGrid"),
    resourceGrid: document.getElementById("resourcePreviewGrid"),
    filterButtons: document.querySelectorAll("[data-resource-filter]"),
    modalBackdrop: document.getElementById("lifelineModal"),
    modalTitle: document.getElementById("modalTitle"),
    modalBadge: document.getElementById("modalBadge"),
    modalBody: document.getElementById("modalBody"),
    modalCloseBtn: document.getElementById("modalCloseBtn"),
    modalDismissBtn: document.getElementById("modalDismissBtn")
  };

  /* ---------- Utility: Escape HTML to prevent XSS ---------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ---------- 1. Multilingual Text Updater ---------- */
  function applyLanguage(lang) {
    const dict = window.LIFELINE_I18N[lang] || window.LIFELINE_I18N.en;
    state.lang = lang;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (dict[key]) {
        node.textContent = dict[key];
      }
    });

    els.langButtons.forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    updateBandwidthLabel();
    renderEmergencies();
  }

  /* ---------- 2. Low-Bandwidth Mode Toggle ---------- */
  function updateBandwidthLabel() {
    if (!els.bandwidthBtn) return;
    const dict = window.LIFELINE_I18N[state.lang] || window.LIFELINE_I18N.en;
    els.bandwidthBtn.textContent = state.lowBandwidth
      ? dict.lowBandwidthOn
      : dict.lowBandwidthOff;
  }

  function toggleLowBandwidth() {
    state.lowBandwidth = !state.lowBandwidth;
    document.body.classList.toggle("low-bandwidth", state.lowBandwidth);
    els.bandwidthBtn.setAttribute("aria-pressed", String(state.lowBandwidth));
    updateBandwidthLabel();
  }

  /* ---------- 3. Render Featured Emergency Cards ---------- */
  function renderEmergencies() {
    if (!els.emergencyGrid) return;
    const items = window.LIFELINE_SAMPLE_DATA.emergencies;

    els.emergencyGrid.innerHTML = items
      .map((emg) => {
        const title = emg.title[state.lang] || emg.title.en;
        const summary = emg.summary[state.lang] || emg.summary.en;
        return `
          <article class="info-card info-card-accent-${escapeHtml(emg.accent)}">
            <div class="info-card-header">
              <span class="badge ${escapeHtml(emg.riskClass)}">
                <span class="badge-dot" aria-hidden="true"></span>
                ${escapeHtml(emg.riskLevel)}
              </span>
              ${emg.isSampleData ? '<span class="sample-tag">Sample Data</span>' : ""}
            </div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(summary)}</p>
            <div class="meta-lines">
              <span><strong>Source:</strong> ${escapeHtml(emg.source)}</span>
              <span><strong>Updated:</strong> ${escapeHtml(emg.lastUpdated)}</span>
            </div>
            <div class="info-card-action">
              <button
                type="button"
                class="btn btn-outline btn-sm"
                data-open-emergency="${escapeHtml(emg.id)}"
              >
                View Before / During / After
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ---------- 4. Render Nearby Resource Preview Cards ---------- */
  function renderResources() {
    if (!els.resourceGrid) return;
    const allItems = window.LIFELINE_SAMPLE_DATA.resources;
    const items =
      state.resourceFilter === "all"
        ? allItems
        : allItems.filter((item) => item.category === state.resourceFilter);

    els.resourceGrid.innerHTML = items
      .map((res) => {
        const accent =
          res.status === "Available"
            ? "green"
            : res.status === "Limited"
            ? "orange"
            : "red";
        return `
          <article class="info-card info-card-accent-${accent}">
            <div class="info-card-header">
              <span class="badge ${escapeHtml(res.statusClass)}">
                <span class="badge-dot" aria-hidden="true"></span>
                ${escapeHtml(res.status)}
              </span>
              ${res.isSampleData ? '<span class="sample-tag">Sample Data</span>' : ""}
            </div>
            <div style="font-size:0.75rem;font-weight:700;color:var(--blue-700);margin-bottom:0.25rem;text-transform:uppercase;letter-spacing:0.04em;">
              ${escapeHtml(res.categoryLabel)}
            </div>
            <h3>${escapeHtml(res.name)}</h3>
            <p style="margin-bottom:0.75rem;">
              <strong>Quantity:</strong> ${escapeHtml(res.quantity)}<br />
              <strong>Distance:</strong> ${escapeHtml(res.distance)}
            </p>
            <div class="meta-lines">
              <span><strong>Provider:</strong> ${escapeHtml(res.provider)}</span>
              <span><strong>Updated:</strong> ${escapeHtml(res.lastUpdated)}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* ---------- 5. Modal Dialog Helpers ---------- */
  let lastFocusedEl = null;

  function openModal({ title, badgeText, badgeClass, bodyHtml }) {
    lastFocusedEl = document.activeElement;
    els.modalTitle.textContent = title;
    els.modalBadge.textContent = badgeText;
    els.modalBadge.className = "badge " + (badgeClass || "badge-blue");
    els.modalBody.innerHTML = bodyHtml;
    els.modalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    els.modalCloseBtn.focus();
  }

  function closeModal() {
    els.modalBackdrop.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function openEmergencyDetail(id) {
    const emg = window.LIFELINE_SAMPLE_DATA.emergencies.find((e) => e.id === id);
    if (!emg) return;
    const title = emg.title[state.lang] || emg.title.en;

    const toList = (arr) =>
      "<ul>" + arr.map((line) => `<li>${escapeHtml(line)}</li>`).join("") + "</ul>";

    openModal({
      title,
      badgeText: emg.riskLevel,
      badgeClass: emg.riskClass,
      bodyHtml: `
        <div class="modal-section">
          <h4>Before an Emergency (Preparedness)</h4>
          ${toList(emg.before)}
        </div>
        <div class="modal-section">
          <h4>During an Emergency (Safety Actions)</h4>
          ${toList(emg.during)}
        </div>
        <div class="modal-section">
          <h4>After an Emergency (Recovery Basics)</h4>
          ${toList(emg.after)}
        </div>
        <div class="modal-meta">
          <strong>Source:</strong> ${escapeHtml(emg.source)}<br />
          <strong>Last Updated:</strong> ${escapeHtml(emg.lastUpdated)}<br />
          <strong>Status:</strong> Illustrative sample data for Phase 1. Official live advisories will connect in Phase 8.
        </div>
      `
    });
  }

  function openRoadmapModal(key) {
    const mod = window.LIFELINE_SAMPLE_DATA.roadmapModules[key];
    if (!mod) return;

    openModal({
      title: mod.title,
      badgeText: "Planned · " + mod.phase,
      badgeClass: "badge-blue",
      bodyHtml: `
        <p style="margin-top:0;color:var(--slate-700);font-size:var(--text-sm);">
          ${escapeHtml(mod.summary)}
        </p>
        <div class="modal-section">
          <h4>What will be built in ${escapeHtml(mod.phase)}</h4>
          <ul>
            ${mod.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
          </ul>
        </div>
        <div class="modal-meta">
          <strong>Development Status:</strong> Phase 1 (Architecture, Database Design &amp; Landing Page) is live. Ask to continue to Phase 2 when you are ready.
        </div>
      `
    });
  }

  /* ---------- 6. Bind Event Listeners ---------- */
  // Language, low-bandwidth & mobile drawer are handled by layout.js when loaded
  if (!window.LIFELINE_LAYOUT) {
    els.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyLanguage(btn.getAttribute("data-lang"));
      });
    });

    if (els.bandwidthBtn) {
      els.bandwidthBtn.addEventListener("click", toggleLowBandwidth);
    }

    if (els.mobileMenuBtn && els.mobileDrawer) {
      els.mobileMenuBtn.addEventListener("click", () => {
        const open = els.mobileDrawer.classList.toggle("open");
        els.mobileMenuBtn.setAttribute("aria-expanded", String(open));
      });

      els.mobileDrawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          els.mobileDrawer.classList.remove("open");
          els.mobileMenuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }
  } else {
    window.LIFELINE_ON_LANG_CHANGE = (lang) => {
      state.lang = lang;
      renderEmergencies();
    };
  }

  els.filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.resourceFilter = btn.getAttribute("data-resource-filter");
      els.filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderResources();
    });
  });

  document.addEventListener("click", (event) => {
    const emgBtn = event.target.closest("[data-open-emergency]");
    if (emgBtn) {
      openEmergencyDetail(emgBtn.getAttribute("data-open-emergency"));
      return;
    }

    const modBtn = event.target.closest("[data-open-module]");
    if (modBtn) {
      openRoadmapModal(modBtn.getAttribute("data-open-module"));
    }
  });

  if (els.modalCloseBtn) els.modalCloseBtn.addEventListener("click", closeModal);
  if (els.modalDismissBtn) els.modalDismissBtn.addEventListener("click", closeModal);

  if (els.modalBackdrop) {
    els.modalBackdrop.addEventListener("click", (event) => {
      if (event.target === els.modalBackdrop) closeModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !els.modalBackdrop.hidden) {
      closeModal();
    }
  });

  /* ---------- 7. Initial Render ---------- */
  const initialLang =
    (window.LIFELINE_AUTH && window.LIFELINE_AUTH.getPrefs().lang) || "en";
  applyLanguage(initialLang);
  renderResources();
})();
