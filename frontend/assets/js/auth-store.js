/* ==========================================================================
   LIFELINE Demo Auth, Profile & Session Store (Phase 2)
   IMPORTANT:
   This module stores accounts in browser `localStorage` so Phase 2 pages
   (Register, Login, Dashboard, Profile, Contact) work immediately before
   Phase 8 connects them to FastAPI + MongoDB Atlas + JWT + Argon2.
   All methods are async so swapping to `fetch('/api/v1/...')` in Phase 8
   keeps page scripts clean and unchanged.
   ========================================================================== */

(function () {
  "use strict";

  const KEYS = {
    USERS: "lifeline_demo_users_v1",
    SESSION: "lifeline_demo_session_v1",
    MESSAGES: "lifeline_support_messages_v1",
    PREFS: "lifeline_ui_prefs_v1"
  };

  const ROLE_META = {
    general_user: { label: "General User", badgeClass: "badge-blue" },
    volunteer: { label: "Volunteer", badgeClass: "badge-green" },
    organisation: { label: "Organisation / NGO", badgeClass: "badge-orange" },
    admin: { label: "Administrator", badgeClass: "badge-red" }
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Lightweight client-side hash strictly for Phase 2 local demo.
     Production Phase 8 uses Argon2 password hashing on the FastAPI backend. */
  async function hashPassword(password) {
    const salted = "lifeline-demo-salt-v1::" + password;
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        const bytes = new TextEncoder().encode(salted);
        const digest = await window.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      } catch (_err) {
        // Fallback below for restricted file:// contexts
      }
    }
    let h = 2166136261;
    for (let i = 0; i < salted.length; i++) {
      h ^= salted.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return "fallback-" + (h >>> 0).toString(16);
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function stripSensitive(user) {
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
  }

  async function ensureSeedUsers() {
    const existing = readJson(KEYS.USERS, null);
    if (Array.isArray(existing) && existing.length > 0) {
      // Upgrade existing Phase 2–8 browser stores so admin@lifeline.demo is available
      if (!existing.some((u) => u.email === "admin@lifeline.demo")) {
        const now = new Date().toISOString();
        existing.push({
          id: "usr-demo-admin",
          fullName: "LIFELINE Administrator",
          email: "admin@lifeline.demo",
          phone: "0891-2550001",
          role: "admin",
          city: "Visakhapatnam",
          district: "Visakhapatnam",
          state: "Andhra Pradesh",
          preferredLang: "en",
          privacyMaskAddress: true,
          notifyAlerts: true,
          notifyRequests: true,
          notifyEmail: true,
          verificationStatus: "verified",
          isDemoAccount: true,
          passwordHash: await hashPassword("Demo@1234"),
          createdAt: now,
          updatedAt: now
        });
        writeJson(KEYS.USERS, existing);
      }
      return existing;
    }

    const demoHash = await hashPassword("Demo@1234");
    const now = new Date().toISOString();
    const seeded = [
      {
        id: "usr-demo-general",
        fullName: "Ananya Rao",
        email: "user@lifeline.demo",
        phone: "98480 00101",
        role: "general_user",
        city: "Visakhapatnam",
        district: "Visakhapatnam",
        state: "Andhra Pradesh",
        preferredLang: "en",
        privacyMaskAddress: true,
        notifyAlerts: true,
        notifyRequests: true,
        notifyEmail: false,
        verificationStatus: "verified",
        isDemoAccount: true,
        passwordHash: demoHash,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "usr-demo-volunteer",
        fullName: "Karthik Reddy",
        email: "volunteer@lifeline.demo",
        phone: "98480 00202",
        role: "volunteer",
        city: "Vijayawada",
        district: "NTR",
        state: "Andhra Pradesh",
        preferredLang: "te",
        privacyMaskAddress: true,
        notifyAlerts: true,
        notifyRequests: true,
        notifyEmail: true,
        verificationStatus: "verified",
        skills: "First Aid, Food Distribution, Shelter Setup",
        isDemoAccount: true,
        passwordHash: demoHash,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "usr-demo-org",
        fullName: "Seva Relief Trust",
        email: "org@lifeline.demo",
        phone: "0891-2550199",
        role: "organisation",
        city: "Visakhapatnam",
        district: "Visakhapatnam",
        state: "Andhra Pradesh",
        preferredLang: "en",
        privacyMaskAddress: false,
        notifyAlerts: true,
        notifyRequests: true,
        notifyEmail: true,
        verificationStatus: "verified",
        organisationName: "Seva Relief Trust (Sample NGO)",
        isDemoAccount: true,
        passwordHash: demoHash,
        createdAt: now,
        updatedAt: now
      },
      {
        id: "usr-demo-admin",
        fullName: "LIFELINE Administrator",
        email: "admin@lifeline.demo",
        phone: "0891-2550001",
        role: "admin",
        city: "Visakhapatnam",
        district: "Visakhapatnam",
        state: "Andhra Pradesh",
        preferredLang: "en",
        privacyMaskAddress: true,
        notifyAlerts: true,
        notifyRequests: true,
        notifyEmail: true,
        verificationStatus: "verified",
        isDemoAccount: true,
        passwordHash: demoHash,
        createdAt: now,
        updatedAt: now
      }
    ];
    writeJson(KEYS.USERS, seeded);
    return seeded;
  }

  function getPrefs() {
    return Object.assign(
      { lang: "en", lowBandwidth: false },
      readJson(KEYS.PREFS, {})
    );
  }

  function savePrefs(partial) {
    const next = Object.assign(getPrefs(), partial);
    writeJson(KEYS.PREFS, next);
    return next;
  }

  function getCurrentUser() {
    const session = readJson(KEYS.SESSION, null);
    if (!session || !session.id) return null;
    const users = readJson(KEYS.USERS, []);
    const live = users.find((u) => u.id === session.id);
    return live ? stripSensitive(live) : null;
  }

  function requireAuth(loginPath) {
    const user = getCurrentUser();
    if (!user) {
      const next = encodeURIComponent(window.location.pathname.split("/").pop() || "user-dashboard.html");
      window.location.replace((loginPath || "login.html") + "?next=" + next);
      return null;
    }
    return user;
  }

  async function register(payload) {
    const users = await ensureSeedUsers();
    const email = String(payload.email || "").trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === email)) {
      return { ok: false, error: "An account with this email already exists. Please log in instead." };
    }

    const allowedRoles = ["general_user", "volunteer", "organisation"];
    const role = allowedRoles.includes(payload.role) ? payload.role : "general_user";
    const now = new Date().toISOString();

    const user = {
      id: "usr-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6),
      fullName: String(payload.fullName || "").trim(),
      email,
      phone: String(payload.phone || "").trim(),
      role,
      city: String(payload.city || "").trim(),
      district: String(payload.district || payload.city || "").trim(),
      state: String(payload.state || "").trim(),
      preferredLang: payload.preferredLang || "en",
      privacyMaskAddress: true,
      notifyAlerts: true,
      notifyRequests: true,
      notifyEmail: Boolean(payload.notifyEmail),
      verificationStatus: role === "general_user" ? "verified" : "pending",
      organisationName: role === "organisation" ? String(payload.organisationName || payload.fullName || "").trim() : "",
      skills: role === "volunteer" ? String(payload.skills || "").trim() : "",
      isDemoAccount: false,
      passwordHash: await hashPassword(payload.password),
      createdAt: now,
      updatedAt: now
    };

    users.push(user);
    writeJson(KEYS.USERS, users);
    const safeUser = stripSensitive(user);
    writeJson(KEYS.SESSION, { id: safeUser.id, role: safeUser.role, loggedInAt: now });
    savePrefs({ lang: safeUser.preferredLang });
    return { ok: true, user: safeUser };
  }

  async function login(emailInput, password) {
    const users = await ensureSeedUsers();
    const email = String(emailInput || "").trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === email);

    if (!user) {
      return { ok: false, error: "No account found with that email. Try a demo account or register first." };
    }

    const hash = await hashPassword(password);
    if (user.passwordHash !== hash) {
      return { ok: false, error: "Incorrect password. Please try again." };
    }

    const now = new Date().toISOString();
    const safeUser = stripSensitive(user);
    writeJson(KEYS.SESSION, { id: safeUser.id, role: safeUser.role, loggedInAt: now });
    if (safeUser.preferredLang) savePrefs({ lang: safeUser.preferredLang });
    return { ok: true, user: safeUser };
  }

  function logout() {
    localStorage.removeItem(KEYS.SESSION);
  }

  async function updateProfile(updates) {
    const current = getCurrentUser();
    if (!current) return { ok: false, error: "Please log in to update your profile." };

    const users = await ensureSeedUsers();
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) return { ok: false, error: "Account not found." };

    const allowedFields = [
      "fullName",
      "phone",
      "city",
      "district",
      "state",
      "preferredLang",
      "privacyMaskAddress",
      "notifyAlerts",
      "notifyRequests",
      "notifyEmail",
      "skills",
      "organisationName"
    ];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        users[idx][field] = updates[field];
      }
    });
    users[idx].updatedAt = new Date().toISOString();

    writeJson(KEYS.USERS, users);
    if (updates.preferredLang) savePrefs({ lang: updates.preferredLang });
    return { ok: true, user: stripSensitive(users[idx]) };
  }

  async function changePassword(currentPassword, newPassword) {
    const current = getCurrentUser();
    if (!current) return { ok: false, error: "Please log in first." };

    const users = await ensureSeedUsers();
    const idx = users.findIndex((u) => u.id === current.id);
    if (idx === -1) return { ok: false, error: "Account not found." };

    const currentHash = await hashPassword(currentPassword);
    if (users[idx].passwordHash !== currentHash) {
      return { ok: false, error: "Current password is incorrect." };
    }

    users[idx].passwordHash = await hashPassword(newPassword);
    users[idx].updatedAt = new Date().toISOString();
    writeJson(KEYS.USERS, users);
    return { ok: true };
  }

  function submitSupportMessage(entry) {
    const list = readJson(KEYS.MESSAGES, []);
    const record = {
      id: "SUP-" + Date.now().toString(36).toUpperCase(),
      name: String(entry.name || "").trim(),
      email: String(entry.email || "").trim(),
      topic: String(entry.topic || "General Inquiry").trim(),
      urgency: String(entry.urgency || "normal"),
      message: String(entry.message || "").trim(),
      createdAt: new Date().toISOString(),
      status: "Received (Demo)"
    };
    list.unshift(record);
    writeJson(KEYS.MESSAGES, list.slice(0, 20));
    return record;
  }

  function getSupportMessages() {
    return readJson(KEYS.MESSAGES, []);
  }

  function getRoleLabel(role) {
    return (ROLE_META[role] && ROLE_META[role].label) || "General User";
  }

  function getRoleBadgeClass(role) {
    return (ROLE_META[role] && ROLE_META[role].badgeClass) || "badge-blue";
  }

  function getInitials(name) {
    const parts = String(name || "U").trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function showToast(message, type) {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      container.setAttribute("role", "status");
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast " + (type || "info");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3800);
  }

  function evaluatePasswordStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (pw.length >= 12) score++;

    if (!pw) return { percent: 0, label: "Enter a password (min 8 characters)", color: "#CBD5E1", score: 0 };
    if (score <= 1) return { percent: 25, label: "Weak — add uppercase, numbers & symbols", color: "#DC2626", score };
    if (score === 2) return { percent: 50, label: "Fair — add another character type", color: "#D97706", score };
    if (score === 3) return { percent: 75, label: "Good password", color: "#2563EB", score };
    return { percent: 100, label: "Strong password", color: "#16A34A", score };
  }

  function getAllUsersSafe() {
    return readJson(KEYS.USERS, []).map(stripSensitive);
  }

  // Seed demo accounts eagerly in the background
  ensureSeedUsers();

  window.LIFELINE_AUTH = {
    ensureSeedUsers,
    getPrefs,
    savePrefs,
    getCurrentUser,
    getAllUsersSafe,
    requireAuth,
    register,
    login,
    logout,
    updateProfile,
    changePassword,
    submitSupportMessage,
    getSupportMessages,
    getRoleLabel,
    getRoleBadgeClass,
    getInitials,
    escapeHtml,
    showToast,
    evaluatePasswordStrength
  };
})();
