/* ==========================================================================
   LIFELINE Module 5: Recovery Management Store (Phase 7)
   Uses browser `localStorage` so Recovery Dashboard, Document Checklists,
   Damage & Loss Reports, and Recovery Requests stay synchronized until
   Phase 8 wires FastAPI + MongoDB Atlas + Object Storage for photos.
   ========================================================================== */

(function () {
  "use strict";

  const KEYS = {
    REPORTS: "lifeline_recovery_reports_v1",
    REQUESTS: "lifeline_recovery_requests_v1",
    CHECKLISTS: "lifeline_recovery_doc_checks_v1"
  };

  const SERVICES = [
    {
      id: "rec-srv-1",
      type: "rehabilitation",
      typeLabel: "Rehabilitation Centre",
      accent: "green",
      name: "District Post-Disaster Rehabilitation Desk (Sample)",
      area: "Collectorate Annex, Maharanipeta",
      contact: "0891-2561077 (Sample)",
      hours: "Mon–Sat, 9:30 AM – 5:30 PM",
      details: "Coordinates temporary shelter transition, ration restoration, and lost-document replacement camps.",
      source: "District Disaster Management Authority (Sample)",
      lastUpdated: "2026-12-30 10:00 IST",
      isSampleData: true
    },
    {
      id: "rec-srv-2",
      type: "mental_health",
      typeLabel: "Mental Health Support",
      accent: "blue",
      name: "Tele-MANAS & Community Counselling Cell",
      area: "City-Wide Phone & Ward Camp",
      contact: "14416 (Official 24/7 Helpline) / 1800-891-4416",
      hours: "24/7 Free Confidential Support",
      details: "Trauma, anxiety, grief, and family stress counselling in English, Telugu, Hindi, and regional languages.",
      source: "MoHFW National Tele Mental Health Reference",
      lastUpdated: "2026-12-30 09:30 IST",
      isSampleData: false
    },
    {
      id: "rec-srv-3",
      type: "medical_recovery",
      typeLabel: "Medical Recovery",
      accent: "red",
      name: "Post-Flood Follow-Up & Wound Care Clinic (Sample)",
      area: "Primary Health Centre, East Ward",
      contact: "0891-2789021 (Sample)",
      hours: "Daily, 8:00 AM – 6:00 PM",
      details: "Tetanus boosters, waterborne-illness screening, chronic-care prescription refills, and physiotherapy referrals.",
      source: "District Health Unit (Sample)",
      lastUpdated: "2026-12-30 11:20 IST",
      isSampleData: true
    },
    {
      id: "rec-srv-4",
      type: "temporary_housing",
      typeLabel: "Temporary Accommodation",
      accent: "orange",
      name: "Transitional Family Housing Wing — Gandhi Nagar (Sample)",
      area: "Ward 14, Gandhi Nagar",
      contact: "0891-2551104 (Sample)",
      hours: "Intake Open 24/7 (Coordinator Referral)",
      details: "Short-term private family rooms for households whose homes are awaiting structural clearance.",
      source: "Municipal Housing & Shelter Board (Sample)",
      lastUpdated: "2026-12-30 12:00 IST",
      isSampleData: true
    },
    {
      id: "rec-srv-5",
      type: "community_rehab",
      typeLabel: "Community Programme",
      accent: "green",
      name: "Livelihood & School Kit Restoration Drive (Sample)",
      area: "Dwaraka Nagar Community Hall",
      contact: "0891-2740312 (Sample)",
      hours: "Tue–Sun, 10:00 AM – 4:00 PM",
      details: "Replaces school uniforms/books for affected children and connects small vendors to micro-recovery grants.",
      source: "Seva Relief Trust (Sample NGO)",
      lastUpdated: "2026-12-29 17:45 IST",
      isSampleData: true
    }
  ];

  const SCHEMES = [
    {
      id: "sch-sdrf",
      category: "Disaster Relief Scheme",
      title: "State / District Disaster Response Fund (SDRF) Assistance",
      summary: "Emergency household assistance, gratuitous relief, and partial house-repair support following officially notified natural calamities.",
      officialLabel: "NDMA Official Portal",
      officialUrl: "https://ndma.gov.in",
      documents: [
        "Aadhaar / Government Photo ID",
        "Bank Account Passbook (front page for DBT)",
        "Ration Card / Residence Proof",
        "Damage Verification Report from Village/Ward Secretariat",
        "Clear Photographs of Damaged House / Property"
      ],
      note: "Exact amounts depend on notified calamity category and state government norms."
    },
    {
      id: "sch-home-ins",
      category: "Insurance Guidance",
      title: "Home, Vehicle & Shop Disaster Insurance Claim Checklist",
      summary: "Step-by-step guide to filing timely flood, cyclone, earthquake, or fire claims with your insurer.",
      officialLabel: "IRDAI Consumer Guide",
      officialUrl: "https://irdai.gov.in",
      documents: [
        "Active Insurance Policy Document Number",
        "Incident Report / Fire Service Report (if applicable)",
        "Date-stamped Before/After Damage Photographs",
        "Repair Estimate from Authorised Contractor / Service Centre",
        "Claim Form & Cancelled Cheque"
      ],
      note: "Notify your insurer promptly (usually within 24–72 hours) and keep damaged items until surveyed."
    },
    {
      id: "sch-pmfby",
      category: "Agricultural Relief",
      title: "Crop Loss Relief & Pradhan Mantri Fasal Bima Yojana (PMFBY)",
      summary: "Guidance for farmers reporting crop damage caused by cyclones, floods, landslides, or unseasonal rain.",
      officialLabel: "PMFBY Official Portal",
      officialUrl: "https://pmfby.gov.in",
      documents: [
        "Land Records / Pattadar Passbook / Lease Proof",
        "Aadhaar & Bank Account Details",
        "Crop Sowing Certificate",
        "Field Damage Photos & Loss Intimation Receipt"
      ],
      note: "Report localised crop losses within 72 hours via official portal, bank branch, or agriculture officer."
    }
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

  function nowLabel() {
    return new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }

  function seedIfNeeded() {
    if (!readJson(KEYS.REPORTS, null)) {
      writeJson(KEYS.REPORTS, [
        {
          id: "DMG-301",
          reporterName: "Ananya Rao (Demo)",
          damageType: "house",
          severity: "moderate",
          incidentDate: "2026-12-28",
          locationLabel: "Gandhi Nagar, Ward 14",
          description: "Rainwater seepage damaged ground-floor plaster and electrical distribution board.",
          photoNames: ["wall_seepage_1.jpg", "meter_box_2.jpg"],
          photoPreviews: [],
          verificationStatus: "inspecting",
          createdAt: "2026-12-29 14:15 IST",
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.REQUESTS, null)) {
      writeJson(KEYS.REQUESTS, [
        {
          id: "REC-401",
          applicantName: "Ananya Rao (Demo)",
          supportType: "govt_scheme",
          supportLabel: "Government Relief Scheme",
          schemeName: "SDRF House Repair Assistance",
          linkedReportId: "DMG-301",
          submittedDocs: ["Aadhaar / Government Photo ID", "Bank Account Passbook (front page for DBT)", "Clear Photographs of Damaged House / Property"],
          pendingRequirements: ["Damage Verification Report from Village/Ward Secretariat"],
          status: "pending_documents",
          createdAt: "2026-12-29 16:05 IST",
          statusHistory: [
            { status: "submitted", note: "Application logged with 3 attached documents.", at: "2026-12-29 16:05 IST" },
            { status: "pending_documents", note: "Awaiting ward surveyor verification sheet.", at: "2026-12-30 09:40 IST" }
          ],
          isSampleData: true
        }
      ]);
    }
  }

  function getReports() {
    seedIfNeeded();
    return readJson(KEYS.REPORTS, []);
  }

  function createReport(payload) {
    const list = getReports();
    const record = {
      id: "DMG-" + Math.floor(310 + Math.random() * 689),
      reporterName: String(payload.reporterName || "Citizen").trim(),
      damageType: payload.damageType || "house",
      severity: payload.severity || "moderate",
      incidentDate: payload.incidentDate || new Date().toISOString().slice(0, 10),
      locationLabel: String(payload.locationLabel || "").trim(),
      description: String(payload.description || "").trim(),
      photoNames: Array.isArray(payload.photoNames) ? payload.photoNames : [],
      photoPreviews: Array.isArray(payload.photoPreviews) ? payload.photoPreviews : [],
      verificationStatus: "submitted",
      createdAt: nowLabel(),
      isSampleData: false
    };
    list.unshift(record);
    writeJson(KEYS.REPORTS, list);
    return record;
  }

  function getRequests() {
    seedIfNeeded();
    return readJson(KEYS.REQUESTS, []);
  }

  function createRequest(payload) {
    const list = getRequests();
    const pending = Array.isArray(payload.pendingRequirements) ? payload.pendingRequirements : [];
    const status = pending.length ? "pending_documents" : "submitted";
    const stamp = nowLabel();
    const record = {
      id: "REC-" + Math.floor(410 + Math.random() * 589),
      applicantName: String(payload.applicantName || "Citizen").trim(),
      supportType: payload.supportType || "govt_scheme",
      supportLabel: payload.supportLabel || "Recovery Support",
      schemeName: String(payload.schemeName || "General Recovery Assistance").trim(),
      linkedReportId: payload.linkedReportId || null,
      submittedDocs: Array.isArray(payload.submittedDocs) ? payload.submittedDocs : [],
      pendingRequirements: pending,
      status,
      createdAt: stamp,
      statusHistory: [
        {
          status,
          note: pending.length
            ? "Submitted with " + pending.length + " pending requirement(s)."
            : "Submitted for verification.",
          at: stamp
        }
      ],
      isSampleData: false
    };
    list.unshift(record);
    writeJson(KEYS.REQUESTS, list);
    return record;
  }

  function getDocChecklistState() {
    return readJson(KEYS.CHECKLISTS, {});
  }

  function toggleDocCheck(key, checked) {
    const state = getDocChecklistState();
    state[key] = Boolean(checked);
    writeJson(KEYS.CHECKLISTS, state);
  }

  seedIfNeeded();

  window.LIFELINE_RECOVERY = {
    SERVICES,
    SCHEMES,
    getReports,
    createReport,
    getRequests,
    createRequest,
    getDocChecklistState,
    toggleDocCheck
  };
})();
