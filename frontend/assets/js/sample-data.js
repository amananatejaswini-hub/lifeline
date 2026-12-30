/* ==========================================================================
   LIFELINE Sample Data (Phase 1 Static Preview)
   IMPORTANT: All records below carry `isSampleData: true` and are clearly
              badged in the UI. In Phase 8, these will be replaced by live
              REST API calls to FastAPI + MongoDB Atlas.
   ========================================================================== */

window.LIFELINE_SAMPLE_DATA = {
  emergencies: [
    {
      id: "emg-flood",
      category: "Floods",
      accent: "blue",
      riskLevel: "High Risk",
      riskClass: "badge-orange",
      title: {
        en: "Floods & Waterlogging",
        te: "వరదలు & నీటి నిల్వ",
        hi: "बाढ़ और जलभराव"
      },
      summary: {
        en: "Recognize rising-water warnings, shut off main power safely, and move only along officially verified routes.",
        te: "నీటి మట్టం హెచ్చరికలను గుర్తించి, విద్యుత్ సరఫరాను ఆపి, ధృవీకరించిన మార్గాల్లోనే సురక్షితంగా వెళ్లండి.",
        hi: "जलस्तर बढ़ने की चेतावनी पहचानें, मुख्य बिजली बंद करें और केवल सत्यापित मार्गों का ही उपयोग करें।"
      },
      before: [
        "Store waterproof copies of IDs, medical prescriptions, and insurance papers.",
        "Keep a 72-hour supply of drinking water, dry food, torch, and first-aid kit.",
        "Note your nearest verified elevated shelter and official district helpline."
      ],
      during: [
        "Switch off main electricity and gas valves if water enters the building.",
        "Never walk or drive through moving floodwater (even 15 cm can knock you down).",
        "Follow official evacuation advisories rather than unverified social media routes."
      ],
      after: [
        "Do not enter flood-damaged buildings until structurally checked.",
        "Boil or purify drinking water before consumption to prevent waterborne illness.",
        "Photograph structural or property damage for recovery and insurance claims."
      ],
      source: "NDMA / SDMA Public Preparedness Guidelines (Sample Entry)",
      lastUpdated: "2026-12-30 10:15 IST",
      isSampleData: true
    },
    {
      id: "emg-cyclone",
      category: "Cyclones",
      accent: "red",
      riskLevel: "Critical Risk",
      riskClass: "badge-red",
      title: {
        en: "Cyclones & Severe Storms",
        te: "తుఫానులు & తీవ్ర గాలులు",
        hi: "चक्रवात और तेज़ तूफ़ान"
      },
      summary: {
        en: "Secure loose outdoor items, monitor official meteorological bulletins, and stay clear of coastal surge zones.",
        te: "బయటి వస్తువులను భద్రపరిచి, అధికారిక వాతావరణ బులిటెన్లను అనుసరించి తీరప్రాంతాల నుండి దూరంగా ఉండండి.",
        hi: "बाहरी वस्तुओं को सुरक्षित करें, आधिकारिक मौसम बुलेटिन सुनें और तटीय क्षेत्रों से दूर रहें।"
      },
      before: [
        "Reinforce windows and trim weak branches near roofs and power lines.",
        "Charge phones and power banks; keep a battery-powered radio ready.",
        "Move vulnerable family members early if an official evacuation order is issued."
      ],
      during: [
        "Stay indoors away from glass windows during high-wind bands.",
        "Do not venture outside during the calm 'eye' of the storm — winds resume sharply.",
        "Avoid downed power lines and metal fencing."
      ],
      after: [
        "Wait for the official all-clear message before returning to coastal zones.",
        "Watch for snakes, broken glass, and unstable trees during cleanup.",
        "Check on elderly neighbours and report blocked roads to local authorities."
      ],
      source: "IMD Coastal Safety Advisory (Sample Entry)",
      lastUpdated: "2026-12-30 09:40 IST",
      isSampleData: true
    },
    {
      id: "emg-fire",
      category: "Fire Accidents",
      accent: "orange",
      riskLevel: "High Risk",
      riskClass: "badge-orange",
      title: {
        en: "Fire Accidents & Smoke",
        te: "అగ్ని ప్రమాదాలు & పొగ",
        hi: "आग दुर्घटनाएँ और धुआँ"
      },
      summary: {
        en: "Stay low beneath smoke, never use elevators, test doors for heat, and assemble at a clear outdoor point.",
        te: "పొగ కింద వంగి నడవండి, లిఫ్టులను వాడకండి, తలుపుల వేడిని గమనించి బయట సురక్షిత ప్రదేశంలో చేరండి.",
        hi: "धुएँ के नीचे झुककर चलें, लिफ्ट का उपयोग न करें, और सुरक्षित खुले स्थान पर एकत्रित हों।"
      },
      before: [
        "Identify at least two exit routes from every room or floor.",
        "Check LPG hoses, electrical loads, and smoke alarms regularly.",
        "Learn how to use a fire extinguisher (PASS: Pull, Aim, Squeeze, Sweep)."
      ],
      during: [
        "Alert occupants, crawl low under smoke, and close doors behind you to slow spread.",
        "If clothes catch fire: Stop, Drop, and Roll while covering your face.",
        "Call Fire Services (101 or 112) from a safe location outside."
      ],
      after: [
        "Never re-enter a burned building until fire officials declare it safe.",
        "Seek medical evaluation even for mild smoke inhalation.",
        "Keep incident reports for insurance and relief assistance."
      ],
      source: "State Fire & Emergency Services Guide (Sample Entry)",
      lastUpdated: "2026-12-29 18:30 IST",
      isSampleData: true
    },
    {
      id: "emg-quake",
      category: "Earthquakes",
      accent: "blue",
      riskLevel: "Moderate Risk",
      riskClass: "badge-blue",
      title: {
        en: "Earthquakes",
        te: "భూకంపాలు",
        hi: "भूकंप"
      },
      summary: {
        en: "Practice Drop, Cover, and Hold On, stay clear of glass and heavy shelves, and expect aftershocks.",
        te: "వంగండి, తలను దాచుకోండి, గట్టిగా పట్టుకోండి; గాజు వస్తువులు మరియు భారీ అరలకు దూరంగా ఉండండి.",
        hi: "झुकें, ढकें और पकड़ कर रखें; काँच और भारी अलमारियों से दूर रहें और आफ्टरशॉक से सावधान रहें।"
      },
      before: [
        "Anchor tall shelves, water heaters, and heavy appliances to walls.",
        "Identify sturdy indoor cover points away from windows.",
        "Agree on an out-of-area family contact to check in with."
      ],
      during: [
        "Drop to hands and knees, cover your head and neck, and hold on until shaking stops.",
        "Stay away from exterior walls, balconies, elevators, and overhead fixtures.",
        "If outdoors, move to an open area clear of buildings, trees, and wires."
      ],
      after: [
        "Expect aftershocks; repeat Drop, Cover, and Hold On if shaking resumes.",
        "Check for gas leaks (smell only — do not strike a match or switch lights).",
        "Use text messages instead of voice calls to keep lines open for emergencies."
      ],
      source: "NDMA Earthquake Preparedness Handbook (Sample Entry)",
      lastUpdated: "2026-12-28 14:20 IST",
      isSampleData: true
    }
  ],

  resources: [
    {
      id: "res-1",
      category: "water",
      categoryLabel: "Drinking Water",
      name: "Municipal Water Refill Station — Sector 4",
      status: "Available",
      statusClass: "badge-green",
      quantity: "4,500 litres remaining",
      distance: "1.4 km away (est.)",
      provider: "Civic Water Works (Sample Org)",
      lastUpdated: "2026-12-30 12:10 IST",
      isSampleData: true
    },
    {
      id: "res-2",
      category: "food",
      categoryLabel: "Food Centre",
      name: "Community Kitchen — ZP High School Hall",
      status: "Available",
      statusClass: "badge-green",
      quantity: "320 cooked meal packs",
      distance: "2.1 km away (est.)",
      provider: "Seva Relief Trust (Sample NGO)",
      lastUpdated: "2026-12-30 11:55 IST",
      isSampleData: true
    },
    {
      id: "res-3",
      category: "medical",
      categoryLabel: "Medical Supplies",
      name: "Primary Health Centre — East Ward",
      status: "Limited",
      statusClass: "badge-orange",
      quantity: "ORS & wound-care kits running low",
      distance: "1.9 km away (est.)",
      provider: "District Health Unit (Sample)",
      lastUpdated: "2026-12-30 11:30 IST",
      isSampleData: true
    },
    {
      id: "res-4",
      category: "shelter",
      categoryLabel: "Temporary Shelter",
      name: "Multi-Purpose Relief Hall — Gandhi Nagar",
      status: "Available",
      statusClass: "badge-green",
      quantity: "68 of 200 beds open · Accessible ramp",
      distance: "3.2 km away (est.)",
      provider: "Municipal Shelter Board (Sample)",
      lastUpdated: "2026-12-30 12:05 IST",
      isSampleData: true
    },
    {
      id: "res-5",
      category: "blood",
      categoryLabel: "Blood Bank",
      name: "Red Cross Regional Blood Centre",
      status: "Limited",
      statusClass: "badge-orange",
      quantity: "O- & B- units urgently needed",
      distance: "4.6 km away (est.)",
      provider: "Verified Blood Network (Sample)",
      lastUpdated: "2026-12-30 10:50 IST",
      isSampleData: true
    },
    {
      id: "res-6",
      category: "medical",
      categoryLabel: "Pharmacy",
      name: "Jan Aushadhi Emergency Counter — Bus Stand",
      status: "Unavailable",
      statusClass: "badge-red",
      quantity: "Temporarily closed for restocking",
      distance: "2.8 km away (est.)",
      provider: "Partner Pharmacy (Sample)",
      lastUpdated: "2026-12-30 09:15 IST",
      isSampleData: true
    }
  ],

  roadmapModules: {
    intelligence: {
      title: "Module 1 — Emergency Intelligence",
      phase: "Phase 3",
      summary: "Dedicated Emergency Intelligence Hub & Emergency Details pages covering 10 hazard categories in English, Telugu, and Hindi.",
      features: [
        "10 emergency categories (Floods, Earthquakes, Cyclones, Landslides, Fire, Road, Medical, Chemical, Industrial, Local)",
        "Causes, warning signs, risk levels, prevention, and Before / During / After guidance",
        "Interactive preparedness checklists and awareness quiz",
        "Clear source citations and last-updated timestamps"
      ]
    },
    safezones: {
      title: "Module 2 — Smart Safe-Zone Finder",
      phase: "Phase 4",
      summary: "Location-based facility finder and interactive map highlighting verified shelters, hospitals, fire stations, blood banks, and official hazard advisories.",
      features: [
        "Filter by Hospital, Shelter, Relief Centre, Fire Station, Blood Bank, Pharmacy, Evacuation Centre",
        "Shelter capacity, water/food status, wheelchair accessibility & contacts",
        "Officially reported road closures and hazard zones to avoid",
        "Strict verification rule: unverified routes are never labeled safe"
      ]
    },
    resources: {
      title: "Module 3 — Emergency Resource Management",
      phase: "Phase 5",
      summary: "Real-time directory, availability tracker, request submission workflow, and smart matching for essential relief items.",
      features: [
        "Track Available / Limited / Unavailable status with quantities",
        "Submit resource requests and follow live fulfilment status",
        "Provider portal for organisations to update inventory",
        "Priority matching for urgent needs & duplicate request checks"
      ]
    },
    community: {
      title: "Module 4 — Community Assistance Network",
      phase: "Phase 6",
      summary: "Privacy-first coordination connecting affected families, verified volunteers, NGOs, and supply donors.",
      features: [
        "Volunteer registration across 7 skill categories",
        "NGO / organisation registration with Admin verification badge",
        "Authorised coordinator assignment & completion tracking",
        "Sensitive addresses hidden from unverified users"
      ]
    },
    recovery: {
      title: "Module 5 — Recovery Management",
      phase: "Phase 7",
      summary: "Post-emergency support hub for rehabilitation, mental health, government relief schemes, and damage documentation.",
      features: [
        "Rehabilitation centres, medical recovery & mental health resources",
        "Government relief schemes, compensation links & document checklists",
        "Damage & loss report form with photo upload support",
        "Step-by-step recovery application status tracker"
      ]
    },
    auth: {
      title: "Accounts, Dashboards & Role-Based Access",
      phase: "Phase 2 & Phase 9",
      summary: "Secure Registration, Login, User Profile, Notifications, and dedicated dashboards for General User, Volunteer, Organisation, and Administrator roles.",
      features: [
        "Hashed passwords (Argon2/bcrypt) & JWT authentication",
        "Role-based access control (RBAC) across FastAPI endpoints",
        "Admin verification queues for NGOs, volunteers & reports",
        "In-app and email notifications on status updates"
      ]
    }
  }
};
