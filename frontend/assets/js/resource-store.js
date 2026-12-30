/* ==========================================================================
   LIFELINE Module 3: Emergency Resource Store & Matching Engine (Phase 5)
   Uses browser `localStorage` so Directory, Provider Portal, Request Form,
   and Priority Matcher stay live & synchronized until Phase 8 wires FastAPI
   + MongoDB Atlas.
   ========================================================================== */

(function () {
  "use strict";

  const KEYS = {
    RESOURCES: "lifeline_resources_v1",
    REQUESTS: "lifeline_resource_requests_v1"
  };

  const CATEGORIES = [
    { key: "food", label: "Food Distribution" },
    { key: "water", label: "Drinking Water" },
    { key: "blood", label: "Blood Bank" },
    { key: "medical", label: "Medical Supplies" },
    { key: "shelter", label: "Temporary Shelter" },
    { key: "clothing", label: "Clothing" },
    { key: "rescue_equipment", label: "Rescue Equipment" }
  ];

  const STATUS_META = {
    available: { label: "Available", badgeClass: "badge-green", accent: "green" },
    limited: { label: "Limited", badgeClass: "badge-orange", accent: "orange" },
    unavailable: { label: "Unavailable", badgeClass: "badge-red", accent: "red" }
  };

  const URGENCY_RANK = { critical: 4, high: 3, medium: 2, low: 1 };
  const URGENCY_META = {
    critical: { label: "Critical", badgeClass: "badge-red" },
    high: { label: "High", badgeClass: "badge-orange" },
    medium: { label: "Medium", badgeClass: "badge-blue" },
    low: { label: "Low", badgeClass: "badge-slate" }
  };

  const REF_POINT = { lat: 17.7245, lng: 83.3068 };

  function distKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  function nowLabel() {
    const d = new Date();
    return d.toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }

  function seedResourcesIfNeeded() {
    const existing = readJson(KEYS.RESOURCES, null);
    if (Array.isArray(existing) && existing.length > 0) return existing;

    const seeded = [
      {
        id: "res-food-1",
        category: "food",
        name: "Community Kitchen — ZP High School Hall",
        provider: "Seva Relief Trust (Sample NGO)",
        area: "Dwaraka Nagar",
        lat: 17.7268,
        lng: 83.3145,
        status: "available",
        quantity: 320,
        unit: "meal packs",
        contact: "0891-2740312 (Sample)",
        source: "Seva Relief Inventory Feed (Sample)",
        lastUpdated: "2026-12-30 11:55 IST",
        isSampleData: true
      },
      {
        id: "res-water-1",
        category: "water",
        name: "Municipal Water Refill Station — Sector 4",
        provider: "Civic Water Works (Sample)",
        area: "MVP Colony",
        lat: 17.7392,
        lng: 83.3291,
        status: "available",
        quantity: 4500,
        unit: "litres",
        contact: "0891-2550410 (Sample)",
        source: "Municipal Utility Desk (Sample)",
        lastUpdated: "2026-12-30 12:10 IST",
        isSampleData: true
      },
      {
        id: "res-water-2",
        category: "water",
        name: "Mobile Tanker Hub — Maddilapalem Depot",
        provider: "District Water Cell (Sample)",
        area: "Maddilapalem",
        lat: 17.7321,
        lng: 83.3189,
        status: "limited",
        quantity: 600,
        unit: "litres",
        contact: "0891-2701122 (Sample)",
        source: "District Relief Control (Sample)",
        lastUpdated: "2026-12-30 11:40 IST",
        isSampleData: true
      },
      {
        id: "res-blood-1",
        category: "blood",
        name: "Red Cross Regional Blood Centre",
        provider: "Verified Blood Bank Network (Sample)",
        area: "Maharanipeta",
        lat: 17.7149,
        lng: 83.3121,
        status: "limited",
        quantity: 18,
        unit: "O-/B- units",
        contact: "0891-2566778 (Sample)",
        source: "Blood Network Status (Sample)",
        lastUpdated: "2026-12-30 10:50 IST",
        isSampleData: true
      },
      {
        id: "res-med-1",
        category: "medical",
        name: "Primary Health Centre — East Ward",
        provider: "District Health Unit (Sample)",
        area: "East Ward",
        lat: 17.7219,
        lng: 83.3168,
        status: "limited",
        quantity: 45,
        unit: "ORS & first-aid kits",
        contact: "0891-2789021 (Sample)",
        source: "Health Supply Tracker (Sample)",
        lastUpdated: "2026-12-30 11:30 IST",
        isSampleData: true
      },
      {
        id: "res-med-2",
        category: "medical",
        name: "Jan Aushadhi Emergency Counter — Bus Stand",
        provider: "Partner Pharmacy (Sample)",
        area: "RTC Complex",
        lat: 17.7241,
        lng: 83.3075,
        status: "unavailable",
        quantity: 0,
        unit: "emergency kits",
        contact: "0891-2569000 (Sample)",
        source: "Partner Pharmacy Notice (Sample)",
        lastUpdated: "2026-12-30 09:15 IST",
        isSampleData: true
      },
      {
        id: "res-shelter-1",
        category: "shelter",
        name: "Multi-Purpose Relief Hall — Gandhi Nagar",
        provider: "Municipal Shelter Board (Sample)",
        area: "Gandhi Nagar",
        lat: 17.7292,
        lng: 83.3005,
        status: "available",
        quantity: 68,
        unit: "open beds",
        contact: "0891-2551104 (Sample)",
        source: "Shelter Board Status (Sample)",
        lastUpdated: "2026-12-30 12:05 IST",
        isSampleData: true
      },
      {
        id: "res-cloth-1",
        category: "clothing",
        name: "Warm Clothing & Blanket Distribution Desk",
        provider: "Seva Relief Trust (Sample NGO)",
        area: "Dwaraka Nagar",
        lat: 17.7259,
        lng: 83.3122,
        status: "available",
        quantity: 190,
        unit: "blanket & clothing packs",
        contact: "0891-2740319 (Sample)",
        source: "Seva Relief Trust (Sample)",
        lastUpdated: "2026-12-30 10:40 IST",
        isSampleData: true
      },
      {
        id: "res-rescue-1",
        category: "rescue_equipment",
        name: "Civic Rescue Depot — Inflatable Boats & Pumps",
        provider: "Municipal Disaster Cell (Sample)",
        area: "Suryabagh",
        lat: 17.7176,
        lng: 83.2974,
        status: "available",
        quantity: 6,
        unit: "dewatering pump sets",
        contact: "101 / 0891-2562101 (Sample)",
        source: "Fire & Rescue Inventory (Sample)",
        lastUpdated: "2026-12-30 12:00 IST",
        isSampleData: true
      }
    ];
    writeJson(KEYS.RESOURCES, seeded);
    return seeded;
  }

  function seedRequestsIfNeeded() {
    const existing = readJson(KEYS.REQUESTS, null);
    if (Array.isArray(existing) && existing.length > 0) return existing;

    const seeded = [
      {
        id: "REQ-RES-201",
        requesterName: "Household #14 (Masked)",
        category: "water",
        quantity: 60,
        unit: "litres",
        urgency: "critical",
        generalArea: "Dwaraka Nagar",
        privateAddress: "Hidden from public users (authorised coordinator only)",
        notes: "Elderly residents and infant on 2nd floor without piped water.",
        status: "submitted",
        matchedResourceId: null,
        matchedResourceName: null,
        fingerprint: "water|dwaraka nagar|household",
        createdAt: "2026-12-30 11:20 IST",
        isSampleData: true
      },
      {
        id: "REQ-RES-202",
        requesterName: "Ward 9 Volunteer Lead (Masked)",
        category: "food",
        quantity: 45,
        unit: "meal packs",
        urgency: "high",
        generalArea: "Gandhi Nagar",
        privateAddress: "Hidden from public users",
        notes: "Evening meal distribution for families moved out of low-lying lane.",
        status: "submitted",
        matchedResourceId: null,
        matchedResourceName: null,
        fingerprint: "food|gandhi nagar|ward9",
        createdAt: "2026-12-30 10:55 IST",
        isSampleData: true
      },
      {
        id: "REQ-RES-203",
        requesterName: "Clinic Nurse (Masked)",
        category: "medical",
        quantity: 12,
        unit: "ORS & first-aid kits",
        urgency: "medium",
        generalArea: "East Ward",
        privateAddress: "Hidden from public users",
        notes: "Restocking community health camp after rain.",
        status: "matched",
        matchedResourceId: "res-med-1",
        matchedResourceName: "Primary Health Centre — East Ward",
        fingerprint: "medical|east ward|clinic",
        createdAt: "2026-12-30 09:40 IST",
        isSampleData: true
      }
    ];
    writeJson(KEYS.REQUESTS, seeded);
    return seeded;
  }

  function getCategoryLabel(key) {
    const found = CATEGORIES.find((c) => c.key === key);
    return found ? found.label : key;
  }

  function getResources() {
    return seedResourcesIfNeeded().map((r) =>
      Object.assign({}, r, { distanceKm: distKm(REF_POINT.lat, REF_POINT.lng, r.lat, r.lng) })
    );
  }

  function addResource(payload) {
    const list = seedResourcesIfNeeded();
    const record = {
      id: "res-" + Date.now().toString(36),
      category: payload.category,
      name: String(payload.name || "").trim(),
      provider: String(payload.provider || "Partner Organisation").trim(),
      area: String(payload.area || "Central Corridor").trim(),
      lat: REF_POINT.lat + (Math.random() - 0.5) * 0.028,
      lng: REF_POINT.lng + (Math.random() - 0.5) * 0.028,
      status: payload.status || (Number(payload.quantity) > 0 ? "available" : "unavailable"),
      quantity: Math.max(0, Number(payload.quantity) || 0),
      unit: String(payload.unit || "units").trim(),
      contact: String(payload.contact || "Contact via coordinator").trim(),
      source: "Organisation Portal Entry (Phase 5 Demo)",
      lastUpdated: nowLabel(),
      isSampleData: false
    };
    list.unshift(record);
    writeJson(KEYS.RESOURCES, list);
    return record;
  }

  function updateResourceStock(id, quantity, status) {
    const list = seedResourcesIfNeeded();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const qty = Math.max(0, Number(quantity) || 0);
    list[idx].quantity = qty;
    list[idx].status = status || (qty === 0 ? "unavailable" : qty < 20 ? "limited" : "available");
    list[idx].lastUpdated = nowLabel();
    writeJson(KEYS.RESOURCES, list);
    return list[idx];
  }

  function getRequests() {
    return seedRequestsIfNeeded().slice().sort((a, b) => {
      const ua = URGENCY_RANK[a.urgency] || 0;
      const ub = URGENCY_RANK[b.urgency] || 0;
      if (ua !== ub) return ub - ua;
      return String(b.id).localeCompare(String(a.id));
    });
  }

  function buildFingerprint(category, generalArea, requesterKey) {
    return [category, String(generalArea || "").trim().toLowerCase(), String(requesterKey || "").trim().toLowerCase()].join("|");
  }

  function findDuplicateRequest(category, generalArea, requesterKey) {
    const fp = buildFingerprint(category, generalArea, requesterKey);
    return seedRequestsIfNeeded().find(
      (r) => r.fingerprint === fp && (r.status === "submitted" || r.status === "matched")
    ) || null;
  }

  function createRequest(payload) {
    const list = seedRequestsIfNeeded();
    const requesterKey = payload.requesterEmail || payload.requesterName || "anon";
    const dup = findDuplicateRequest(payload.category, payload.generalArea, requesterKey);
    if (dup && !payload.allowDuplicate) {
      return { ok: false, duplicate: dup, error: "A similar active request already exists (" + dup.id + ")." };
    }

    const record = {
      id: "REQ-RES-" + Math.floor(300 + Math.random() * 699),
      requesterName: String(payload.requesterName || "Citizen (Masked)").trim(),
      category: payload.category,
      quantity: Math.max(1, Number(payload.quantity) || 1),
      unit: String(payload.unit || "units").trim(),
      urgency: payload.urgency || "medium",
      generalArea: String(payload.generalArea || "").trim(),
      privateAddress: String(payload.privateAddress || "").trim() || "Not provided",
      notes: String(payload.notes || "").trim(),
      status: "submitted",
      matchedResourceId: null,
      matchedResourceName: null,
      fingerprint: buildFingerprint(payload.category, payload.generalArea, requesterKey),
      createdAt: nowLabel(),
      isSampleData: false
    };

    list.unshift(record);
    writeJson(KEYS.REQUESTS, list);
    return { ok: true, request: record };
  }

  function matchRequestToResource(requestId, resourceId) {
    const reqs = seedRequestsIfNeeded();
    const resources = seedResourcesIfNeeded();
    const rIdx = reqs.findIndex((r) => r.id === requestId);
    const res = resources.find((x) => x.id === resourceId);
    if (rIdx === -1 || !res) return null;

    reqs[rIdx].status = "matched";
    reqs[rIdx].matchedResourceId = res.id;
    reqs[rIdx].matchedResourceName = res.name;
    writeJson(KEYS.REQUESTS, reqs);
    return reqs[rIdx];
  }

  function updateRequestStatus(requestId, newStatus) {
    const reqs = seedRequestsIfNeeded();
    const rIdx = reqs.findIndex((r) => r.id === requestId);
    if (rIdx === -1) return null;
    reqs[rIdx].status = newStatus;
    writeJson(KEYS.REQUESTS, reqs);
    return reqs[rIdx];
  }

  /* Smart Priority Matching: ranks available & limited providers by stock fit + proximity */
  function findBestMatches(category, neededQty) {
    const qty = Number(neededQty) || 0;
    return getResources()
      .filter((r) => r.category === category && r.status !== "unavailable")
      .map((r) => {
        let score = 0;
        if (r.status === "available") score += 50;
        if (r.status === "limited") score += 25;
        if (r.quantity >= qty) score += 30;
        else if (r.quantity > 0) score += 10;
        score += Math.max(0, 20 - Math.round(r.distanceKm * 4));
        return Object.assign({}, r, { matchScore: score });
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }

  seedResourcesIfNeeded();
  seedRequestsIfNeeded();

  window.LIFELINE_RESOURCES = {
    CATEGORIES,
    STATUS_META,
    URGENCY_META,
    getCategoryLabel,
    getResources,
    addResource,
    updateResourceStock,
    getRequests,
    findDuplicateRequest,
    createRequest,
    matchRequestToResource,
    updateRequestStatus,
    findBestMatches
  };
})();
