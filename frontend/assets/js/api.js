/* ==========================================================================
   LIFELINE FastAPI Client Connector (Phase 8)
   Connects the HTML/CSS/JS frontend to FastAPI (`/api/v1`) when running,
   and detects offline/static mode cleanly so demo pages continue working.
   ========================================================================== */

(function () {
  "use strict";

  const DEFAULT_BASE =
    window.LIFELINE_API_BASE ||
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
      ? "http://127.0.0.1:8001"
      : "");

  const TOKEN_KEY = "lifeline_jwt_token_v1";

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY) || "";
    } catch (_e) {
      return "";
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (_e) {}
  }

  async function request(path, options) {
    if (!DEFAULT_BASE) {
      throw new Error("API base URL not configured.");
    }
    const opts = Object.assign({ method: "GET", headers: {} }, options || {});
    const token = getToken();
    if (token) opts.headers["Authorization"] = "Bearer " + token;
    if (opts.body && !(opts.body instanceof FormData) && !opts.headers["Content-Type"]) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(opts.body);
    }

    const res = await fetch(DEFAULT_BASE + path, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "API request failed (" + res.status + ")");
    }
    return data;
  }

  async function checkHealth() {
    if (!DEFAULT_BASE) {
      return { online: false, database: "offline_bundle" };
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1800);
      const res = await fetch(DEFAULT_BASE + "/health", { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) return { online: false, database: "unreachable" };
      const body = await res.json();
      return { online: true, database: body.database || "unknown" };
    } catch (_e) {
      return { online: false, database: "offline" };
    }
  }

  window.LIFELINE_API = {
    BASE_URL: DEFAULT_BASE,
    getToken,
    setToken,
    checkHealth,
    request,
    login: (email, password) =>
      request("/api/v1/auth/login", { method: "POST", body: { email, password } }),
    register: (payload) =>
      request("/api/v1/auth/register", { method: "POST", body: payload }),
    me: () => request("/api/v1/auth/me"),
    getNotifications: () => request("/api/v1/notifications"),
    markNotificationRead: (id) =>
      request("/api/v1/notifications/" + encodeURIComponent(id) + "/read", { method: "PATCH" }),
    markAllNotificationsRead: () =>
      request("/api/v1/notifications/read-all", { method: "PATCH" }),
    getAdminOverview: () => request("/api/v1/admin/overview"),
    getAdminPending: () => request("/api/v1/admin/pending"),
    decideVerification: (entity, id, status, note) =>
      request(`/api/v1/admin/verifications/${encodeURIComponent(entity)}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: { status, note: note || "" }
      })
  };
})();
