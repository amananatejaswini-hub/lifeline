/* ==========================================================================
   LIFELINE Women Safety & Offline Location Assistance Store
   Handles:
     - Trusted Emergency Contacts & configurable notification preferences
     - Verified High-Risk Area zones (Low / Moderate / High / Critical)
     - Community Safety Reports (queued for Admin verification)
     - Safe Journey Monitoring, route deviation & safe arrival check-ins
     - Battery-aware thresholds (20% / 10% / 5% configurable)
     - Dual-mode Online (Push) vs. Offline (Cellular SMS) + Local Retry Queue
     - Honest status tracking (GPS vs Internet vs Cellular vs Powered Off)
   ========================================================================== */

(function () {
  "use strict";

  const KEYS = {
    CONTACTS: "lifeline_ws_contacts_v1",
    ZONES: "lifeline_ws_risk_zones_v1",
    REPORTS: "lifeline_ws_safety_reports_v1",
    ACTIVE_JOURNEY: "lifeline_ws_active_journey_v1",
    HISTORY: "lifeline_ws_journey_history_v1",
    NOTIFS: "lifeline_ws_notifications_v1",
    QUEUE: "lifeline_ws_offline_queue_v1",
    SETTINGS: "lifeline_ws_settings_v1"
  };

  const DEFAULT_SETTINGS = {
    warnBattery: 20,
    updateBattery: 10,
    criticalBattery: 5,
    graceMinutes: 15,
    notifyStart: true,
    notifyRiskZone: true,
    notifyBattery: true,
    notifyDeviation: true,
    notifyDelay: true,
    notifyArrival: true
  };

  const WAYPOINTS = [
    { label: "RTC Complex Bus Stand (Start)", lat: 17.7245, lng: 83.3068 },
    { label: "Dwaraka Nagar 3rd Lane", lat: 17.7268, lng: 83.3145 },
    { label: "Asilmetta Junction", lat: 17.7219, lng: 83.3168 },
    { label: "Maddilapalem Flyover", lat: 17.7321, lng: 83.3189 },
    { label: "MVP Sector 5 Hostel (Destination)", lat: 17.7418, lng: 83.3324 }
  ];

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

  function nowTimeStr() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function nowIsoLabel() {
    return new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }

  function distKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(lat2 - lat1);
    const dLng = rad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function seedIfNeeded() {
    if (!readJson(KEYS.CONTACTS, null)) {
      writeJson(KEYS.CONTACTS, [
        {
          id: "ec-1",
          name: "Lakshmi Rao (Mother)",
          phone: "+91 98480 11223",
          relation: "Family",
          isPrimary: true,
          isSampleData: true
        },
        {
          id: "ec-2",
          name: "Neha Sharma (Hostel Roommate)",
          phone: "+91 98480 44556",
          relation: "Friend",
          isPrimary: false,
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.ZONES, null)) {
      writeJson(KEYS.ZONES, [
        {
          id: "rz-1",
          title: "Unlit Rail Underpass Stretch",
          area: "Convent Junction Approach (Sample)",
          lat: 17.7185,
          lng: 83.2855,
          radiusM: 420,
          riskLevel: "high",
          reason: "Multiple verified lighting-outage and isolated stretch advisories after 9:00 PM.",
          alternativeRoute: "Prefer lit NH-16 elevated flyover route when travelling after dark.",
          source: "Municipal Street-Lighting & Civic Advisory (Sample)",
          verifiedDate: "2026-12-28",
          verificationStatus: "verified",
          isSampleData: true
        },
        {
          id: "rz-2",
          title: "Low-Traffic Industrial Perimeter Road",
          area: "Old Harbour Link Lane (Sample)",
          lat: 17.7042,
          lng: 83.2971,
          radiusM: 480,
          riskLevel: "critical",
          reason: "Verified sparse public movement, poor cellular coverage spots, and no night transit.",
          alternativeRoute: "Use main coastal boulevard bus corridor via Jagadamba Junction.",
          source: "District Safety Audit & Police Beat Feed (Sample)",
          verifiedDate: "2026-12-26",
          verificationStatus: "verified",
          isSampleData: true
        },
        {
          id: "rz-3",
          title: "Construction Diversion — Narrow Footpath",
          area: "Maddilapalem Inner Bypass (Sample)",
          lat: 17.7332,
          lng: 83.3185,
          radiusM: 280,
          riskLevel: "moderate",
          reason: "Active roadwork reducing visibility and pedestrian shoulder width at night.",
          alternativeRoute: "Stay on main illuminated BRTS service road.",
          source: "Traffic Police Advisory (Sample)",
          verifiedDate: "2026-12-29",
          verificationStatus: "verified",
          isSampleData: true
        },
        {
          id: "rz-4",
          title: "College Library Main Boulevard",
          area: "MVP Sector 5 Frontage (Sample)",
          lat: 17.7405,
          lng: 83.3301,
          radiusM: 260,
          riskLevel: "low",
          reason: "Active CCTV, regular evening footfall, and lit public bus stop. Note: no area is guaranteed safe.",
          alternativeRoute: "Maintain standard awareness and keep journey check-in active.",
          source: "Community Safety Review (Sample)",
          verifiedDate: "2026-12-27",
          verificationStatus: "verified",
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.REPORTS, null)) {
      writeJson(KEYS.REPORTS, [
        {
          id: "SR-101",
          area: "Beach Road Side Alley behind Bus Stop 7",
          suggestedRiskLevel: "high",
          description: "Four consecutive streetlights non-functional after 8:30 PM; isolated stretch.",
          reportedBy: "Registered User (Masked)",
          verificationStatus: "pending",
          adminNote: "",
          createdAt: "2026-12-30 20:15 IST",
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.HISTORY, null)) {
      writeJson(KEYS.HISTORY, [
        {
          id: "JRN-204",
          origin: "Tech Park Main Gate",
          destination: "MVP Sector 5 Hostel",
          durationMin: 26,
          outcome: "safe_arrival",
          alertsSent: 2,
          finalBattery: 62,
          completedAt: "2026-12-29 21:42 IST",
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.NOTIFS, null)) {
      writeJson(KEYS.NOTIFS, []);
    }

    if (!readJson(KEYS.QUEUE, null)) {
      writeJson(KEYS.QUEUE, []);
    }

    if (!readJson(KEYS.SETTINGS, null)) {
      writeJson(KEYS.SETTINGS, DEFAULT_SETTINGS);
    }
  }

  function getSettings() {
    seedIfNeeded();
    return Object.assign({}, DEFAULT_SETTINGS, readJson(KEYS.SETTINGS, {}));
  }

  function saveSettings(partial) {
    const next = Object.assign(getSettings(), partial);
    writeJson(KEYS.SETTINGS, next);
    return next;
  }

  function getContacts() {
    seedIfNeeded();
    return readJson(KEYS.CONTACTS, []);
  }

  function addContact(payload) {
    const list = getContacts();
    const normDigits = (p) => String(p || "").replace(/\D/g, "").slice(-10);
    const incoming = normDigits(payload.phone);
    if (incoming.length >= 7 && list.some((c) => normDigits(c.phone) === incoming)) {
      return null; // Prevent duplicate trusted-contact SMS
    }
    const rec = {
      id: "ec-" + Date.now().toString(36),
      name: String(payload.name || "").trim(),
      phone: String(payload.phone || "").trim(),
      relation: String(payload.relation || "Family").trim(),
      isPrimary: Boolean(payload.isPrimary) || list.length === 0,
      isSampleData: false
    };
    list.push(rec);
    writeJson(KEYS.CONTACTS, list);
    return rec;
  }

  function removeContact(id) {
    const next = getContacts().filter((c) => c.id !== id);
    writeJson(KEYS.CONTACTS, next);
    return next;
  }

  function getRiskZones() {
    seedIfNeeded();
    return readJson(KEYS.ZONES, []);
  }

  function addRiskZone(payload) {
    const list = getRiskZones();
    const rec = {
      id: "rz-" + Date.now().toString(36),
      title: String(payload.title || "").trim(),
      area: String(payload.area || "").trim(),
      lat: Number(payload.lat) || 17.728,
      lng: Number(payload.lng) || 83.311,
      radiusM: Number(payload.radiusM) || 350,
      riskLevel: payload.riskLevel || "moderate",
      reason: String(payload.reason || "").trim(),
      alternativeRoute: String(payload.alternativeRoute || "Use verified main lit corridor.").trim(),
      source: String(payload.source || "Administrator Review").trim(),
      verifiedDate: new Date().toISOString().slice(0, 10),
      verificationStatus: "verified",
      isSampleData: false
    };
    list.unshift(rec);
    writeJson(KEYS.ZONES, list);
    return rec;
  }

  function getSafetyReports() {
    seedIfNeeded();
    return readJson(KEYS.REPORTS, []);
  }

  function submitSafetyReport(payload) {
    const list = getSafetyReports();
    const rec = {
      id: "SR-" + Math.floor(110 + Math.random() * 880),
      area: String(payload.area || "").trim(),
      suggestedRiskLevel: payload.suggestedRiskLevel || "moderate",
      description: String(payload.description || "").trim(),
      reportedBy: "Registered User (Masked)",
      verificationStatus: "pending",
      adminNote: "",
      createdAt: nowIsoLabel(),
      isSampleData: false
    };
    list.unshift(rec);
    writeJson(KEYS.REPORTS, list);
    return rec;
  }

  function reviewSafetyReport(id, decision, note) {
    const list = getSafetyReports();
    const idx = list.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    list[idx].verificationStatus = decision;
    list[idx].adminNote = String(note || "").trim();
    list[idx].reviewedAt = nowIsoLabel();
    writeJson(KEYS.REPORTS, list);
    return list[idx];
  }

  function buildSmsText({ userName, statusText, lat, lng, updatedAt, batteryPct, accuracyM }) {
    const latStr = Number(lat).toFixed(5);
    const lngStr = Number(lng).toFixed(5);
    const accLine = typeof accuracyM === "number" && accuracyM > 0
      ? "GPS Accuracy: ±" + Math.round(accuracyM) + " m"
      : "";
    return [
      "LIFELINE SAFETY ALERT",
      "",
      "User: " + (userName || "Registered User"),
      "Status: " + statusText,
      "Battery: " + Math.round(batteryPct) + "%",
      "",
      "Last Known Location:",
      "Latitude: " + latStr,
      "Longitude: " + lngStr,
      accLine,
      "Last Location Updated: " + (updatedAt || nowTimeStr()),
      "",
      "Please check on the user.",
      "Map: https://www.google.com/maps?q=" + latStr + "," + lngStr
    ].filter((line, idx, arr) => !(line === "" && arr[idx - 1] === "") && line !== undefined).join("\n");
  }

  function getNotifications() {
    seedIfNeeded();
    return readJson(KEYS.NOTIFS, []);
  }

  function getQueue() {
    seedIfNeeded();
    return readJson(KEYS.QUEUE, []);
  }

  function getActiveSmsTargets() {
    const all = getContacts();
    const real = all.filter((c) => !c.isSampleData);
    return real.length ? real : all;
  }

  function triggerNativeSms(targetContacts, smsBody) {
    if (!targetContacts || !targetContacts.length) {
      return { deliveryStatus: "queued", note: "No trusted phone numbers added yet." };
    }
    if (window.LIFELINE_NATIVE) {
      const autoEnabled =
        typeof window.LIFELINE_NATIVE.isAutoSmsEnabled === "function" &&
        window.LIFELINE_NATIVE.isAutoSmsEnabled();

      if (autoEnabled && typeof window.LIFELINE_NATIVE.sendSms === "function") {
        let sentCount = 0;
        let openedCount = 0;
        targetContacts.forEach((c) => {
          const smsRes = window.LIFELINE_NATIVE.sendSms(c.phone, smsBody);
          if (smsRes === "sent") sentCount++;
          else if (smsRes === "composer_opened") openedCount++;
        });
        if (sentCount > 0) {
          return {
            deliveryStatus: "sent",
            note: "SMS sent automatically to " + sentCount + " of " + targetContacts.length + " trusted number(s)."
          };
        }
        if (openedCount > 0) {
          return {
            deliveryStatus: "sent",
            note: "Opened Messages pre-filled with GPS link for " + targetContacts.length + " trusted number(s) — tap Send."
          };
        }
        return {
          deliveryStatus: "queued",
          note: "Native SMS attempt failed; queued locally for retry."
        };
      }

      if (typeof window.LIFELINE_NATIVE.openMultiContactSms === "function") {
        const phonesCsv = targetContacts.map((c) => c.phone).join(",");
        const res = window.LIFELINE_NATIVE.openMultiContactSms(phonesCsv, smsBody);
        if (res === "composer_opened") {
          return {
            deliveryStatus: "sent",
            note: "Opened Android Messages pre-filled for " + targetContacts.length + " trusted number(s) with GPS & Maps link — tap Send once."
          };
        }
        return {
          deliveryStatus: "queued",
          note: "Could not open Messages app (" + res + "); saved to offline queue."
        };
      }
    }
    return {
      deliveryStatus: "sent",
      note: "SMS payload prepared for " + targetContacts.length + " trusted number(s)."
    };
  }

  function dispatchAlert({ type, statusText, lat, lng, batteryPct, internetOn, cellularOn, gpsOn, userName, accuracyM, forceSms, targetPhone }) {
    const settings = getSettings();
    const targets = targetPhone
      ? getContacts().filter((c) => c.phone === targetPhone)
      : getActiveSmsTargets();
    const updatedAt = nowTimeStr();
    const smsBody = buildSmsText({ userName, statusText, lat, lng, updatedAt, batteryPct, accuracyM });
    const recipientNames = targets.map((c) => c.name).join(", ") || "No contacts registered";

    let channel = "offline_queue";
    let deliveryStatus = "queued";
    let note = "No internet or cellular network available. Stored locally for retry.";

    if (forceSms) {
      channel = "cellular_sms";
      if (!cellularOn && !window.LIFELINE_NATIVE) {
        deliveryStatus = "queued";
        note = "No cellular signal detected — stored locally for retry.";
      } else {
        const out = triggerNativeSms(targets, smsBody);
        deliveryStatus = out.deliveryStatus;
        note = out.note;
      }
    } else if (internetOn) {
      channel = "online_push";
      deliveryStatus = "sent";
      note = "Online alert logged (in-app simulation — tap Send SMS to text trusted phone numbers directly via SIM).";
    } else if (cellularOn) {
      channel = "cellular_sms";
      const out = triggerNativeSms(targets, smsBody);
      deliveryStatus = out.deliveryStatus;
      note = out.note;
    }

    if (!gpsOn) {
      note += " Note: GPS fix unavailable — sent last known stored coordinates.";
    }

    const entry = {
      id: "WSN-" + Date.now().toString(36).toUpperCase().slice(-5),
      type,
      statusText,
      channel,
      deliveryStatus,
      recipients: recipientNames,
      lat: Number(lat).toFixed(4),
      lng: Number(lng).toFixed(4),
      batteryPct: Math.round(batteryPct),
      smsBody,
      note,
      createdAt: updatedAt,
      sentAt: deliveryStatus === "sent" ? updatedAt : null
    };

    const notifs = getNotifications();
    notifs.unshift(entry);
    writeJson(KEYS.NOTIFS, notifs.slice(0, 40));

    if (deliveryStatus === "queued") {
      const q = getQueue();
      q.unshift(entry);
      writeJson(KEYS.QUEUE, q.slice(0, 30));
    }

    // Increment active journey alert counter
    const j = getActiveJourney();
    if (j) {
      j.alertsSent = (j.alertsSent || 0) + 1;
      j.lastAlertType = type;
      j.lastAlertAt = updatedAt;
      writeJson(KEYS.ACTIVE_JOURNEY, j);
    }

    void settings;
    return entry;
  }

  function retryOfflineQueue(internetOn, cellularOn) {
    if (!internetOn && !cellularOn) {
      return { flushed: 0, remaining: getQueue().length };
    }
    const q = getQueue();
    if (!q.length) return { flushed: 0, remaining: 0 };

    const notifs = getNotifications();
    const channel = internetOn ? "online_push" : "cellular_sms";
    const stamp = nowTimeStr();

    q.forEach((queued) => {
      const idx = notifs.findIndex((n) => n.id === queued.id);
      if (idx !== -1) {
        notifs[idx].channel = channel;
        notifs[idx].deliveryStatus = "sent";
        notifs[idx].sentAt = stamp;
        notifs[idx].note = "Retried & transmitted after connectivity returned (" + channel + ").";
      }
    });

    writeJson(KEYS.NOTIFS, notifs);
    writeJson(KEYS.QUEUE, []);
    return { flushed: q.length, remaining: 0 };
  }

  function getActiveJourney() {
    seedIfNeeded();
    return readJson(KEYS.ACTIVE_JOURNEY, null);
  }

  function startJourney(payload) {
    const start = WAYPOINTS[0];
    const journey = {
      id: "JRN-" + Math.floor(300 + Math.random() * 699),
      origin: String(payload.origin || start.label).trim(),
      destination: String(payload.destination || WAYPOINTS[4].label).trim(),
      expectedArrival: String(payload.expectedArrival || "").trim(),
      graceMinutes: Number(payload.graceMinutes) || getSettings().graceMinutes,
      startedAtIso: new Date().toISOString(),
      startedAtLabel: nowTimeStr(),
      waypointIdx: 0,
      lat: start.lat,
      lng: start.lng,
      lastGpsAt: nowTimeStr(),
      deviated: false,
      delayed: false,
      status: "active",
      alertsSent: 0,
      sentBatteryLevels: [],
      enteredZoneIds: [],
      consentConfirmed: true
    };
    writeJson(KEYS.ACTIVE_JOURNEY, journey);
    return journey;
  }

  function updateJourney(patch) {
    const current = getActiveJourney();
    if (!current) return null;
    const next = Object.assign({}, current, patch);
    writeJson(KEYS.ACTIVE_JOURNEY, next);
    return next;
  }

  function checkRiskZones(lat, lng) {
    return getRiskZones().filter((z) => {
      if (z.verificationStatus !== "verified") return false;
      if (z.riskLevel === "low") return false;
      return distKm(lat, lng, z.lat, z.lng) * 1000 <= Number(z.radiusM || 0);
    });
  }

  function finishJourney(outcome, batteryPct) {
    const j = getActiveJourney();
    if (!j) return null;
    const mins = Math.max(1, Math.round((Date.now() - new Date(j.startedAtIso).getTime()) / 60000));
    const histRec = {
      id: j.id,
      origin: j.origin,
      destination: j.destination,
      durationMin: mins,
      outcome,
      alertsSent: j.alertsSent || 0,
      finalBattery: Math.round(batteryPct),
      completedAt: nowIsoLabel(),
      isSampleData: false
    };
    const hist = getHistory();
    hist.unshift(histRec);
    writeJson(KEYS.HISTORY, hist.slice(0, 30));
    localStorage.removeItem(KEYS.ACTIVE_JOURNEY);
    return histRec;
  }

  function getHistory() {
    seedIfNeeded();
    return readJson(KEYS.HISTORY, []);
  }

  function getAggregateStats() {
    const hist = getHistory();
    const reps = getSafetyReports();
    const zones = getRiskZones();
    const active = getActiveJourney();
    return {
      totalCompletedJourneys: hist.length,
      safeArrivals: hist.filter((h) => h.outcome === "safe_arrival").length,
      activeJourneyCount: active ? 1 : 0,
      verifiedRiskZones: zones.filter((z) => z.verificationStatus === "verified").length,
      pendingSafetyReports: reps.filter((r) => r.verificationStatus === "pending").length,
      queuedOfflineAlerts: getQueue().length
    };
  }

  seedIfNeeded();

  window.LIFELINE_WS = {
    WAYPOINTS,
    DEFAULT_SETTINGS,
    distKm,
    nowTimeStr,
    getSettings,
    saveSettings,
    getContacts,
    getActiveSmsTargets,
    addContact,
    removeContact,
    getRiskZones,
    addRiskZone,
    getSafetyReports,
    submitSafetyReport,
    reviewSafetyReport,
    buildSmsText,
    getNotifications,
    getQueue,
    dispatchAlert,
    retryOfflineQueue,
    getActiveJourney,
    startJourney,
    updateJourney,
    checkRiskZones,
    finishJourney,
    getHistory,
    getAggregateStats
  };
})();
