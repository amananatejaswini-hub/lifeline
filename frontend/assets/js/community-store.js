/* ==========================================================================
   LIFELINE Module 4: Community Assistance Network Store (Phase 6)
   Uses browser `localStorage` so Community Hub, Volunteer Registration,
   and Organisation Dashboard stay synchronized until Phase 8 wires FastAPI
   + MongoDB Atlas.

   PRIVACY & SAFETY RULES:
   - Public/unverified views MUST use masked requester name, general area only,
     and MUST hide phone numbers / exact home addresses.
   - Only `verificationStatus === "verified"` volunteers may be assigned to
     assistance requests by coordinators.
   ========================================================================== */

(function () {
  "use strict";

  const KEYS = {
    VOLUNTEERS: "lifeline_volunteers_v1",
    ORGS: "lifeline_organisations_v1",
    REQUESTS: "lifeline_assistance_requests_v1",
    ASSIGNMENTS: "lifeline_assignments_v1"
  };

  const CATEGORIES = [
    { key: "medical", label: "Medical Assistance" },
    { key: "food", label: "Food Distribution" },
    { key: "rescue", label: "Rescue Support" },
    { key: "transport", label: "Transportation" },
    { key: "shelter", label: "Shelter Management" },
    { key: "blood", label: "Blood Donation" },
    { key: "general", label: "General Assistance" }
  ];

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function nowLabel() {
    return new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }

  function getCategoryLabel(key) {
    const found = CATEGORIES.find((c) => c.key === key);
    return found ? found.label : key;
  }

  function maskPhone(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (digits.length < 4) return "Protected";
    return "******" + digits.slice(-4);
  }

  function seedIfNeeded() {
    if (!readJson(KEYS.ORGS, null)) {
      writeJson(KEYS.ORGS, [
        {
          id: "org-seva-1",
          name: "Seva Relief Trust (Sample NGO)",
          type: "NGO",
          serviceAreas: ["Dwaraka Nagar", "Gandhi Nagar", "MVP Colony"],
          capabilities: ["Food Distribution", "Clothing", "Shelter Management"],
          contact: "0891-2740312 (Sample)",
          verificationStatus: "verified",
          isSampleData: true
        },
        {
          id: "org-redcross-1",
          name: "Coastal Health & Blood Volunteers (Sample)",
          type: "Medical Relief Group",
          serviceAreas: ["Maharanipeta", "East Ward", "Asilmetta"],
          capabilities: ["Medical Assistance", "Blood Donation", "First Aid"],
          contact: "0891-2566778 (Sample)",
          verificationStatus: "verified",
          isSampleData: true
        },
        {
          id: "org-new-1",
          name: "Harbour Youth Aid Collective (Pending)",
          type: "Volunteer Group",
          serviceAreas: ["Old Harbour Lane"],
          capabilities: ["General Assistance", "Transportation"],
          contact: "Hidden until verified",
          verificationStatus: "pending",
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.VOLUNTEERS, null)) {
      writeJson(KEYS.VOLUNTEERS, [
        {
          id: "vol-1",
          name: "Karthik Reddy",
          phone: "98480 00202",
          email: "volunteer@lifeline.demo",
          location: "Dwaraka Nagar",
          categories: ["food", "shelter"],
          skills: "First Aid, Crowd Management, Supply Sorting",
          availability: "Evenings & Weekends",
          verificationStatus: "verified",
          completedTasks: 7,
          isSampleData: true
        },
        {
          id: "vol-2",
          name: "Dr. Meena Iyer",
          phone: "98480 00315",
          email: "meena@lifeline.demo",
          location: "Maharanipeta",
          categories: ["medical", "blood"],
          skills: "Emergency Triage, CPR, ORS Camp Setup",
          availability: "On-Call (24 hrs notice)",
          verificationStatus: "verified",
          completedTasks: 12,
          isSampleData: true
        },
        {
          id: "vol-3",
          name: "Suresh Naidu",
          phone: "98480 00419",
          email: "suresh@lifeline.demo",
          location: "MVP Colony",
          categories: ["transport", "rescue"],
          skills: "SUV Utility Vehicle, Basic Boat Safety",
          availability: "Full-Day (Alerts)",
          verificationStatus: "verified",
          completedTasks: 5,
          isSampleData: true
        },
        {
          id: "vol-4",
          name: "Divya Krishnan",
          phone: "98480 00521",
          email: "divya@lifeline.demo",
          location: "Gandhi Nagar",
          categories: ["general", "food"],
          skills: "Telugu/Hindi Translation, Elder Check-ins",
          availability: "Weekdays",
          verificationStatus: "pending",
          completedTasks: 0,
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.REQUESTS, null)) {
      writeJson(KEYS.REQUESTS, [
        {
          id: "AST-101",
          kind: "need_help",
          requesterName: "Lakshmi Devi (Demo)",
          publicAlias: "Household #101 (Masked)",
          category: "transport",
          description: "Wheelchair-accessible transport needed to district clinic follow-up.",
          generalArea: "MVP Colony",
          privateAddress: "Plot 14, Sector 3 Lane (Authorised Coordinator Only)",
          privatePhone: "98480 11223",
          urgency: "high",
          status: "submitted",
          createdAt: "2026-12-30 11:10 IST",
          isSampleData: true
        },
        {
          id: "AST-102",
          kind: "need_help",
          requesterName: "Ramesh V. (Demo)",
          publicAlias: "Household #102 (Masked)",
          category: "medical",
          description: "Elderly diabetic patient needs insulin cold-pack check and prescription pickup.",
          generalArea: "East Ward",
          privateAddress: "Door 7-2-19, Temple Road (Authorised Coordinator Only)",
          privatePhone: "98480 33445",
          urgency: "critical",
          status: "assigned",
          createdAt: "2026-12-30 10:05 IST",
          isSampleData: true
        },
        {
          id: "DON-201",
          kind: "offer_donation",
          requesterName: "Priya & Friends (Demo Donor)",
          publicAlias: "Verified Donor #201",
          category: "food",
          description: "Offering 40 dry ration kits (rice, dal, oil, ORS) for distribution via a verified NGO.",
          generalArea: "Dwaraka Nagar",
          privateAddress: "Drop-off ready near Diamond Park (Coordinator Only)",
          privatePhone: "98480 55667",
          urgency: "normal",
          status: "submitted",
          routedOrgId: "org-seva-1",
          routedOrgName: "Seva Relief Trust (Sample NGO)",
          createdAt: "2026-12-30 09:50 IST",
          isSampleData: true
        }
      ]);
    }

    if (!readJson(KEYS.ASSIGNMENTS, null)) {
      writeJson(KEYS.ASSIGNMENTS, [
        {
          id: "ASN-501",
          requestId: "AST-102",
          volunteerId: "vol-2",
          volunteerName: "Dr. Meena Iyer",
          category: "medical",
          orgName: "Coastal Health & Blood Volunteers (Sample)",
          status: "in_progress",
          notes: "Cold-pack medicine verified; en route to East Ward.",
          assignedAt: "2026-12-30 10:25 IST",
          completedAt: null
        }
      ]);
    }
  }

  function getOrgs() {
    seedIfNeeded();
    return readJson(KEYS.ORGS, []);
  }

  function registerOrg(payload) {
    const list = getOrgs();
    const record = {
      id: "org-" + Date.now().toString(36),
      name: String(payload.name || "").trim(),
      type: String(payload.type || "NGO"),
      serviceAreas: String(payload.serviceAreas || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      capabilities: Array.isArray(payload.capabilities) ? payload.capabilities : [],
      contact: String(payload.contact || "").trim(),
      verificationStatus: "pending",
      isSampleData: false
    };
    list.unshift(record);
    writeJson(KEYS.ORGS, list);
    return record;
  }

  function getVolunteers() {
    seedIfNeeded();
    return readJson(KEYS.VOLUNTEERS, []);
  }

  function registerVolunteer(payload) {
    const list = getVolunteers();
    const record = {
      id: "vol-" + Date.now().toString(36),
      name: String(payload.name || "").trim(),
      phone: String(payload.phone || "").trim(),
      email: String(payload.email || "").trim().toLowerCase(),
      location: String(payload.location || "").trim(),
      categories: Array.isArray(payload.categories) && payload.categories.length ? payload.categories : ["general"],
      skills: String(payload.skills || "").trim(),
      availability: String(payload.availability || "Flexible").trim(),
      verificationStatus: "pending", // Admin verifies in Phase 9
      completedTasks: 0,
      isSampleData: false
    };
    list.unshift(record);
    writeJson(KEYS.VOLUNTEERS, list);
    return record;
  }

  function getRawRequests() {
    seedIfNeeded();
    return readJson(KEYS.REQUESTS, []);
  }

  /* Strictly masks sensitive details for public / unverified callers */
  function getPublicRequests() {
    return getRawRequests().map((r) => ({
      id: r.id,
      kind: r.kind,
      displayName: r.publicAlias || "Household (Masked)",
      category: r.category,
      description: r.description,
      generalArea: r.generalArea,
      contactDisplay: "Hidden (verified coordinators only)",
      urgency: r.urgency,
      status: r.status,
      routedOrgName: r.routedOrgName || null,
      createdAt: r.createdAt,
      isSampleData: r.isSampleData
    }));
  }

  function createAssistanceRequest(payload) {
    const list = getRawRequests();
    const isDonation = payload.kind === "offer_donation";
    const num = Math.floor(200 + Math.random() * 799);
    const id = (isDonation ? "DON-" : "AST-") + num;
    const org = isDonation ? getOrgs().find((o) => o.id === payload.routedOrgId) : null;

    const record = {
      id,
      kind: isDonation ? "offer_donation" : "need_help",
      requesterName: String(payload.name || "Citizen").trim(),
      publicAlias: isDonation ? "Verified Donor #" + num : "Household #" + num + " (Masked)",
      category: payload.category || "general",
      description: String(payload.description || "").trim(),
      generalArea: String(payload.generalArea || "").trim(),
      privateAddress: String(payload.privateAddress || "Not provided").trim(),
      privatePhone: String(payload.phone || "").trim(),
      urgency: isDonation ? "normal" : payload.urgency || "high",
      status: "submitted",
      routedOrgId: org ? org.id : null,
      routedOrgName: org ? org.name : null,
      createdAt: nowLabel(),
      isSampleData: false
    };
    list.unshift(record);
    writeJson(KEYS.REQUESTS, list);
    return record;
  }

  function getAssignments() {
    seedIfNeeded();
    return readJson(KEYS.ASSIGNMENTS, []);
  }

  /* Safety check: refuses to assign unverified volunteers */
  function assignVolunteer(requestId, volunteerId, orgName) {
    const reqs = getRawRequests();
    const vols = getVolunteers();
    const rIdx = reqs.findIndex((r) => r.id === requestId);
    const vol = vols.find((v) => v.id === volunteerId);
    if (rIdx === -1 || !vol) return { ok: false, error: "Request or volunteer not found." };
    if (vol.verificationStatus !== "verified") {
      return { ok: false, error: "Safety rule: Unverified volunteers cannot be assigned to requests." };
    }

    const asnList = getAssignments();
    const asn = {
      id: "ASN-" + Math.floor(600 + Math.random() * 399),
      requestId: reqs[rIdx].id,
      volunteerId: vol.id,
      volunteerName: vol.name,
      category: reqs[rIdx].category,
      orgName: orgName || "Authorised Coordinator",
      status: "assigned",
      notes: "Assigned by authorised coordinator.",
      assignedAt: nowLabel(),
      completedAt: null
    };
    asnList.unshift(asn);
    reqs[rIdx].status = "assigned";
    writeJson(KEYS.ASSIGNMENTS, asnList);
    writeJson(KEYS.REQUESTS, reqs);
    return { ok: true, assignment: asn };
  }

  function updateAssignmentStatus(assignmentId, newStatus, note) {
    const asnList = getAssignments();
    const idx = asnList.findIndex((a) => a.id === assignmentId);
    if (idx === -1) return null;

    asnList[idx].status = newStatus;
    if (note) asnList[idx].notes = note;
    if (newStatus === "completed") asnList[idx].completedAt = nowLabel();
    writeJson(KEYS.ASSIGNMENTS, asnList);

    const reqs = getRawRequests();
    const rIdx = reqs.findIndex((r) => r.id === asnList[idx].requestId);
    if (rIdx !== -1) {
      reqs[rIdx].status = newStatus === "completed" ? "completed" : "in_progress";
      writeJson(KEYS.REQUESTS, reqs);
    }

    if (newStatus === "completed") {
      const vols = getVolunteers();
      const vIdx = vols.findIndex((v) => v.id === asnList[idx].volunteerId);
      if (vIdx !== -1) {
        vols[vIdx].completedTasks = (vols[vIdx].completedTasks || 0) + 1;
        writeJson(KEYS.VOLUNTEERS, vols);
      }
    }
    return asnList[idx];
  }

  seedIfNeeded();

  window.LIFELINE_COMMUNITY = {
    CATEGORIES,
    getCategoryLabel,
    maskPhone,
    getOrgs,
    registerOrg,
    getVolunteers,
    registerVolunteer,
    getRawRequests,
    getPublicRequests,
    createAssistanceRequest,
    getAssignments,
    assignVolunteer,
    updateAssignmentStatus
  };
})();
