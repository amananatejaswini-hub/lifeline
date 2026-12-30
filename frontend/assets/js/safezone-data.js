/* ==========================================================================
   LIFELINE Module 2: Smart Safe-Zone Finder Dataset (Phase 4)
   Sample region: Visakhapatnam Municipal Corridor (illustrative demo coords).

   SAFETY RULE (Strictly Enforced):
   - NEVER label a facility as "Safe" unless `verificationStatus === "verified"`.
   - Unverified submissions MUST carry `verificationStatus: "unverified"` and
     show a warning banner telling users to verify with authorities first.
   - Evacuation routes are shown ONLY when officially verified (`verifiedRoute: true`).
   - All records carry `isSampleData: true`, `source`, and `lastUpdated`.
   ========================================================================== */

window.LIFELINE_SAFEZONES = {
  defaultUserPoint: {
    label: "RTC Complex Reference Point (Demo Default)",
    lat: 17.7245,
    lng: 83.3068,
    isDefault: true
  },

  facilityTypes: [
    { key: "all", label: "All Facilities" },
    { key: "hospital", label: "Hospitals" },
    { key: "shelter", label: "Shelters" },
    { key: "relief_centre", label: "Relief Centres" },
    { key: "fire_station", label: "Fire Stations" },
    { key: "blood_bank", label: "Blood Banks" },
    { key: "pharmacy", label: "Pharmacies" },
    { key: "evacuation_centre", label: "Evacuation Centres" }
  ],

  facilities: [
    {
      id: "sz-hosp-1",
      name: "King George District General Hospital (Sample Entry)",
      type: "hospital",
      typeLabel: "Hospital",
      color: "#DC2626",
      shortCode: "H",
      address: "Maharani Peta Main Road, Ward 18",
      lat: 17.7118,
      lng: 83.3046,
      contact: "0891-2564891 (Sample)",
      capacityTotal: 450,
      capacityAvailable: 74,
      hasWater: true,
      hasFood: true,
      hasMedical: true,
      accessible: true,
      verificationStatus: "verified",
      verifiedRouteLabel: "Verified Emergency Corridor via Jagadamba–KGH Approach (Mock)",
      source: "District Health & Medical Board (Sample)",
      lastUpdated: "2026-12-30 12:15 IST",
      isSampleData: true,
      notes: "24/7 trauma triage, emergency oxygen, and backup generator available."
    },
    {
      id: "sz-shelter-1",
      name: "Multi-Purpose Relief Hall — Gandhi Nagar",
      type: "shelter",
      typeLabel: "Emergency Shelter",
      color: "#16A34A",
      shortCode: "S",
      address: "Ward 14, Gandhi Nagar Main Road",
      lat: 17.7292,
      lng: 83.3005,
      contact: "0891-2551104 (Sample)",
      capacityTotal: 200,
      capacityAvailable: 68,
      hasWater: true,
      hasFood: true,
      hasMedical: false,
      accessible: true,
      verificationStatus: "verified",
      verifiedRouteLabel: null,
      source: "Municipal Shelter Board (Sample)",
      lastUpdated: "2026-12-30 12:05 IST",
      isSampleData: true,
      notes: "Elevated ground-floor hall with wheelchair ramp, clean toilets, and drinking-water tanks."
    },
    {
      id: "sz-relief-1",
      name: "ZP High School Relief Centre — Dwaraka Nagar",
      type: "relief_centre",
      typeLabel: "Relief Centre",
      color: "#2563EB",
      shortCode: "R",
      address: "3rd Lane, Dwaraka Nagar",
      lat: 17.7268,
      lng: 83.3145,
      contact: "0891-2740312 (Sample)",
      capacityTotal: 320,
      capacityAvailable: 145,
      hasWater: true,
      hasFood: true,
      hasMedical: true,
      accessible: false,
      verificationStatus: "verified",
      verifiedRouteLabel: null,
      source: "SDMA / Municipal Relief Cell (Sample)",
      lastUpdated: "2026-12-30 11:50 IST",
      isSampleData: true,
      notes: "Community kitchen operational; dry ration kits and ORS packets stocked."
    },
    {
      id: "sz-fire-1",
      name: "Central Fire & Rescue Station — Suryabagh",
      type: "fire_station",
      typeLabel: "Fire Station",
      color: "#D97706",
      shortCode: "F",
      address: "Suryabagh Junction, Opposite Old Bus Depot",
      lat: 17.7176,
      lng: 83.2974,
      contact: "101 / 0891-2562101 (Sample)",
      capacityTotal: null,
      capacityAvailable: null,
      hasWater: true,
      hasFood: false,
      hasMedical: true,
      accessible: true,
      verificationStatus: "verified",
      verifiedRouteLabel: null,
      source: "State Fire & Emergency Services (Sample)",
      lastUpdated: "2026-12-30 12:00 IST",
      isSampleData: true,
      notes: "24/7 rapid response rescue tenders, inflatable boats, and lighting towers."
    },
    {
      id: "sz-blood-1",
      name: "Red Cross Regional Blood Centre",
      type: "blood_bank",
      typeLabel: "Blood Bank",
      color: "#B91C1C",
      shortCode: "B",
      address: "Near Collectorate Circle, Maharanipeta",
      lat: 17.7149,
      lng: 83.3121,
      contact: "0891-2566778 (Sample)",
      capacityTotal: 120,
      capacityAvailable: 42,
      hasWater: true,
      hasFood: false,
      hasMedical: true,
      accessible: true,
      verificationStatus: "verified",
      verifiedRouteLabel: null,
      source: "Verified Blood Bank Network (Sample)",
      lastUpdated: "2026-12-30 10:50 IST",
      isSampleData: true,
      notes: "O- and B- units currently limited. Call ahead to confirm cross-match stock."
    },
    {
      id: "sz-pharm-1",
      name: "Jan Aushadhi 24x7 Pharmacy — Asilmetta",
      type: "pharmacy",
      typeLabel: "Pharmacy",
      color: "#0F766E",
      shortCode: "P",
      address: "Asilmetta Junction, Ground Floor",
      lat: 17.7219,
      lng: 83.3168,
      contact: "0891-2789021 (Sample)",
      capacityTotal: null,
      capacityAvailable: null,
      hasWater: false,
      hasFood: false,
      hasMedical: true,
      accessible: true,
      verificationStatus: "verified",
      verifiedRouteLabel: null,
      source: "Partner Pharmacy Registry (Sample)",
      lastUpdated: "2026-12-30 11:25 IST",
      isSampleData: true,
      notes: "Insulin, ORS, basic antibiotics, bandages, and essential chronic prescriptions stocked."
    },
    {
      id: "sz-evac-1",
      name: "MVP Indoor Stadium Evacuation Centre",
      type: "evacuation_centre",
      typeLabel: "Evacuation Centre",
      color: "#1D4ED8",
      shortCode: "E",
      address: "Sector 5, MVP Colony Double Road",
      lat: 17.7418,
      lng: 83.3324,
      contact: "0891-2759800 (Sample)",
      capacityTotal: 600,
      capacityAvailable: 390,
      hasWater: true,
      hasFood: true,
      hasMedical: true,
      accessible: true,
      verificationStatus: "verified",
      verifiedRouteLabel: "Verified Elevated Route via National Highway 16 Bypass (Mock)",
      source: "DDMA Cyclone Evacuation Plan (Sample)",
      lastUpdated: "2026-12-30 12:20 IST",
      isSampleData: true,
      notes: "Primary inland cyclone evacuation hub away from low-lying coastal surge zones."
    },
    {
      id: "sz-unverified-1",
      name: "Private Community Hall — East Harbour Lane",
      type: "shelter",
      typeLabel: "Shelter (Unverified)",
      color: "#64748B",
      shortCode: "?",
      address: "Near Old Harbour Drain Road (Unconfirmed)",
      lat: 17.7028,
      lng: 83.2961,
      contact: "Not verified yet",
      capacityTotal: 80,
      capacityAvailable: null,
      hasWater: false,
      hasFood: false,
      hasMedical: false,
      accessible: false,
      verificationStatus: "unverified",
      verifiedRouteLabel: null,
      source: "Unverified Crowd Submission (Pending Admin Check)",
      lastUpdated: "2026-12-30 09:05 IST",
      isSampleData: true,
      notes: "CAUTION: Not yet inspected for structural safety, waterlogging, or sanitation. Do NOT rely on this location as safe."
    }
  ],

  hazards: [
    {
      id: "hz-1",
      type: "road_closure",
      typeLabel: "Road Closure",
      severity: "high",
      badgeClass: "badge-red",
      title: "Low-Lying Underpass Waterlogged — Convent Junction",
      area: "Convent Junction Rail Underpass (Sample)",
      lat: 17.7185,
      lng: 83.2855,
      radiusMeters: 420,
      avoidAdvice: "Avoid this underpass due to 2.5 ft standing rainwater. Use the verified elevated NH-16 bypass instead.",
      source: "Traffic Police Advisory Feed (Sample Entry)",
      lastUpdated: "2026-12-30 12:18 IST",
      isSampleData: true
    },
    {
      id: "hz-2",
      type: "affected_area",
      typeLabel: "Affected Area",
      severity: "high",
      badgeClass: "badge-orange",
      title: "Coastal High-Tide / Surge Watch Strip",
      area: "Beach Road Low-Lying Frontage (Sample)",
      lat: 17.7142,
      lng: 83.3292,
      radiusMeters: 520,
      avoidAdvice: "Stay clear of sea-wall footpaths and unbarricaded beach access points until the official all-clear bulletin.",
      source: "IMD / Coastal Alert Cell (Sample Entry)",
      lastUpdated: "2026-12-30 11:40 IST",
      isSampleData: true
    },
    {
      id: "hz-3",
      type: "hazard_warning",
      typeLabel: "Hazard Warning",
      severity: "moderate",
      badgeClass: "badge-orange",
      title: "Fallen Tree & Utility Cable Clearance in Progress",
      area: "Seethammadhara Inner Road — Block B (Sample)",
      lat: 17.7374,
      lng: 83.3095,
      radiusMeters: 280,
      avoidAdvice: "Do not walk or park near taped-off overhead cables while municipal crews clear the lane.",
      source: "Municipal Emergency Desk (Sample Entry)",
      lastUpdated: "2026-12-30 11:10 IST",
      isSampleData: true
    }
  ],

  /* Only officially verified evacuation corridors are drawn on the map */
  verifiedRoutes: [
    {
      id: "rt-1",
      name: "Verified Elevated Evacuation Corridor (RTC -> MVP Indoor Stadium)",
      source: "DDMA Official Route Bulletin (Sample)",
      lastUpdated: "2026-12-30 12:00 IST",
      points: [
        { lat: 17.7245, lng: 83.3068 },
        { lat: 17.7315, lng: 83.3118 },
        { lat: 17.7370, lng: 83.3228 },
        { lat: 17.7418, lng: 83.3324 }
      ]
    }
  ],

  /* Haversine formula: accurate great-circle distance in km */
  getDistanceKm: function (lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
};

// Apply Admin verification overrides saved in Phase 9 Admin Dashboard
try {
  if (typeof localStorage !== "undefined") {
    const overrides = JSON.parse(localStorage.getItem("lifeline_safezone_overrides_v1") || "{}");
    window.LIFELINE_SAFEZONES.facilities.forEach((f) => {
      if (overrides[f.id]) {
        f.verificationStatus = overrides[f.id];
        if (overrides[f.id] === "verified") {
          f.typeLabel = f.typeLabel.replace(" (Unverified)", "");
          f.source = "Admin-Verified Inspection (Phase 9)";
        }
      }
    });
  }
} catch (_e) {}
