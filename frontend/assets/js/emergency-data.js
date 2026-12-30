/* ==========================================================================
   LIFELINE Module 1: Emergency Intelligence Dataset (Phase 3)
   Covers all 10 emergency categories with multilingual support (EN / TE / HI),
   causes, warning signs, prevention, safety precautions, and Before / During /
   After step-by-step guidance, plus preparedness checklist & quiz.

   IMPORTANT: Clearly tagged `isSampleData: true` for transparency.
   Phase 8 replaces this static file with FastAPI + MongoDB Atlas endpoints.
   ========================================================================== */

window.LIFELINE_INTELLIGENCE = {
  ui: {
    en: {
      hubEyebrow: "Module 1 · Emergency Intelligence",
      hubTitle: "Understand Every Emergency Before It Happens",
      hubSubtitle: "Simple, step-by-step safety guides across 10 emergency categories in English, Telugu, and Hindi — with verified source notes and last-updated timestamps.",
      searchPlaceholder: "Search floods, fire, chemical, road...",
      allRisks: "All Risk Levels",
      allGroups: "All Categories",
      openGuide: "Open Full Guide",
      before: "Before",
      during: "During",
      after: "After",
      causes: "Common Causes",
      warningSigns: "Warning Signs",
      prevention: "Prevention Methods",
      precautions: "Safety Precautions",
      source: "Source",
      updated: "Last Updated",
      backToHub: "Back to All Categories",
      printGuide: "Print / Save Offline",
      checklistTitle: "Emergency Go-Bag & Preparedness Checklist",
      quizTitle: "Quick Emergency Preparedness Quiz",
      nextQuestion: "Next Question",
      restartQuiz: "Retake Quiz",
      relatedTitle: "Other Emergency Categories",
      noResults: "No emergency categories match your current search or filter."
    },
    te: {
      hubEyebrow: "మాడ్యూల్ 1 · అత్యవసర సమాచారం",
      hubTitle: "ప్రతి అత్యవసర పరిస్థితిని ముందే తెలుసుకోండి",
      hubSubtitle: "ఇంగ్లీష్, తెలుగు మరియు హిందీలో 10 అత్యవసర విభాగాలకు సరళమైన భద్రతా మార్గదర్శకాలు — మూలం మరియు నవీకరించిన సమయంతో.",
      searchPlaceholder: "వరదలు, అగ్ని, రసాయన, రోడ్డు వెతకండి...",
      allRisks: "అన్ని ప్రమాద స్థాయిలు",
      allGroups: "అన్ని విభాగాలు",
      openGuide: "పూర్తి మార్గదర్శి చూడండి",
      before: "ముందు (సన్నద్ధత)",
      during: "సమయంలో (భద్రత)",
      after: "తర్వాత (పునరుద్ధరణ)",
      causes: "సాధారణ కారణాలు",
      warningSigns: "హెచ్చరిక సంకేతాలు",
      prevention: "నివారణ పద్ధతులు",
      precautions: "భద్రతా జాగ్రత్తలు",
      source: "మూలం",
      updated: "చివరి నవీకరణ",
      backToHub: "అన్ని విభాగాలకు తిరిగి వెళ్లండి",
      printGuide: "ప్రింట్ / ఆఫ్‌లైన్ సేవ్",
      checklistTitle: "అత్యవసర గో-బ్యాగ్ & సన్నద్ధత చెక్‌లిస్ట్",
      quizTitle: "అత్యవసర సన్నద్ధత క్విజ్",
      nextQuestion: "తరువాతి ప్రశ్న",
      restartQuiz: "మళ్లీ ప్రయత్నించండి",
      relatedTitle: "ఇతర అత్యవసర విభాగాలు",
      noResults: "మీ శోధనకు సరిపోయే విభాగాలు లేవు."
    },
    hi: {
      hubEyebrow: "मॉड्यूल 1 · आपातकालीन जानकारी",
      hubTitle: "हर आपात स्थिति को पहले ही समझें",
      hubSubtitle: "अंग्रेज़ी, तेलुगु और हिंदी में 10 आपातकालीन श्रेणियों के सरल सुरक्षा निर्देश — स्रोत और अंतिम अपडेट समय के साथ।",
      searchPlaceholder: "बाढ़, आग, रसायन, सड़क खोजें...",
      allRisks: "सभी जोखिम स्तर",
      allGroups: "सभी श्रेणियाँ",
      openGuide: "पूरा गाइड देखें",
      before: "पहले (तैयारी)",
      during: "दौरान (सुरक्षा)",
      after: "बाद में (पुनर्वास)",
      causes: "सामान्य कारण",
      warningSigns: "चेतावनी संकेत",
      prevention: "रोकथाम के उपाय",
      precautions: "सुरक्षा सावधानियाँ",
      source: "स्रोत",
      updated: "अंतिम अपडेट",
      backToHub: "सभी श्रेणियों पर लौटें",
      printGuide: "प्रिंट / ऑफ़लाइन सहेजें",
      checklistTitle: "आपातकालीन गो-बैग और तैयारी चेकलिस्ट",
      quizTitle: "त्वरित आपातकालीन तैयारी क्विज़",
      nextQuestion: "अगला प्रश्न",
      restartQuiz: "क्विज़ फिर से लें",
      relatedTitle: "अन्य आपातकालीन श्रेणियाँ",
      noResults: "आपकी खोज से मेल खाने वाली कोई श्रेणी नहीं मिली।"
    }
  },

  categories: [
    {
      slug: "floods",
      group: "natural",
      groupLabel: "Natural Disaster",
      risk: "high",
      riskLabel: "High Risk",
      badgeClass: "badge-orange",
      accent: "blue",
      icon: "water",
      source: "NDMA / SDMA Flood Preparedness Guide (Sample Entry)",
      lastUpdated: "2026-12-30 10:15 IST",
      isSampleData: true,
      title: { en: "Floods", te: "వరదలు", hi: "बाढ़" },
      summary: {
        en: "Heavy rainfall, river overflow, or blocked drains causing sudden waterlogging and fast-moving water.",
        te: "భారీ వర్షాలు, నదులు పొంగిపొర్లడం లేదా కాలువలు మూసుకుపోవడం వల్ల ఏర్పడే వరదలు.",
        hi: "भारी बारिश, नदी उफान या नालियों के जाम होने से होने वाला अचानक जलभराव।"
      },
      causes: {
        en: [
          "Sustained heavy monsoon rainfall or cloudbursts",
          "Overflowing rivers, canals, reservoirs, or dam water releases",
          "Poor urban drainage and blocked stormwater channels",
          "Coastal storm surges during cyclones"
        ],
        te: [
          "నిరంతర భారీ వర్షాలు లేదా కుండపోత వర్షపాతం",
          "నదులు, కాలువలు మరియు జలాశయాలు పొంగిపొర్లడం",
          "పట్టణాల్లో డ్రైనేజీ వ్యవస్థ మూసుకుపోవడం",
          "తుఫాను సమయంలో సముద్ర అలల ఉద్ధృతి"
        ],
        hi: [
          "लगातार भारी मानसूनी बारिश या बादल फटना",
          "नदियों, नहरों और जलाशयों का ओवरफ़्लो होना",
          "शहरी जल निकासी नालियों का जाम होना",
          "चक्रवात के दौरान तटीय तूफ़ानी लहरें"
        ]
      },
      warningSigns: [
        "Official yellow, orange, or red rainfall alerts from IMD / SDMA",
        "Rapidly rising muddy water in local drains, streams, or rivers",
        "Water backing up through ground-floor drains or basements",
        "Dam release announcements for downstream areas"
      ],
      prevention: [
        "Keep neighbourhood drains and gutters clear of plastic and debris",
        "Elevate electrical sockets, inverters, and important documents",
        "Avoid building or parking in low-lying floodplains"
      ],
      precautions: [
        "Never walk, swim, or drive through moving floodwater",
        "Keep children away from open manholes and submerged wires",
        "Trust only official government evacuation routes and advisories"
      ],
      before: {
        en: [
          "Pack a 72-hour Go-Bag with drinking water, dry food, torch, medicines, and waterproof ID copies.",
          "Identify the nearest officially verified elevated shelter or relief centre.",
          "Move vehicles, gas cylinders, and valuables to higher floors if water warnings are issued."
        ],
        te: [
          "త్రాగునీరు, పొడి ఆహారం, టార్చ్, మందులు మరియు వాటర్‌ప్రూఫ్ డాక్యుమెంట్లతో 72 గంటల గో-బ్యాగ్ సిద్ధం చేయండి.",
          "సమీపంలో ఉన్న ధృవీకరించిన ఎత్తైన ఆశ్రయ కేంద్రాన్ని ముందుగా గుర్తించండి.",
          "హెచ్చరికలు వచ్చిన వెంటనే వాహనాలు, గ్యాస్ సిలిండర్లు, విలువైన వస్తువులను ఎత్తైన స్థలానికి తరలించండి."
        ],
        hi: [
          "पीने का पानी, सूखा भोजन, टॉर्च, दवाइयाँ और वॉटरप्रूफ दस्तावेज़ों के साथ 72 घंटे का गो-बैग तैयार रखें।",
          "सबसे नज़दीकी सत्यापित ऊँचे आश्रय या राहत केंद्र की पहचान पहले से करें।",
          "चेतावनी मिलते ही वाहन, गैस सिलेंडर और ज़रूरी सामान ऊँची जगह पर ले जाएँ।"
        ]
      },
      during: {
        en: [
          "Turn off main electricity supply and gas valves if water begins entering your home.",
          "Move to higher ground using only officially verified routes; avoid shortcuts through waterlogged roads.",
          "Just 15 cm (6 inches) of fast-moving water can knock down an adult — stay out of currents."
        ],
        te: [
          "నీరు ఇంట్లోకి రాగానే ప్రధాన విద్యుత్ స్విచ్ మరియు గ్యాస్ వాల్వ్‌ను ఆపివేయండి.",
          "అధికారికంగా ధృవీకరించిన మార్గాల ద్వారా మాత్రమే ఎత్తైన ప్రాంతానికి వెళ్లండి.",
          "వేగంగా ప్రవహించే 15 సెం.మీ నీరు కూడా మనిషిని పడగొట్టగలదు — నీటిలో నడవకండి."
        ],
        hi: [
          "घर में पानी घुसने पर मुख्य बिजली स्विच और गैस वाल्व बंद कर दें।",
          "केवल आधिकारिक रूप से सत्यापित मार्गों से ही ऊँचे स्थान पर जाएँ।",
          "15 सेमी तेज़ बहता पानी भी इंसान को गिरा सकता है — बहते पानी में न चलें।"
        ]
      },
      after: {
        en: [
          "Wait for local authorities to declare structures and roads safe before returning.",
          "Boil or purify drinking water and discard food that touched floodwater.",
          "Take clear photographs of damaged walls, floors, or property for recovery and insurance claims."
        ],
        te: [
          "స్థానిక అధికారులు భవనాలు, రోడ్లు సురక్షితమని ప్రకటించే వరకు తిరిగి రాకండి.",
          "నీటిని మరిగించి మాత్రమే తాగండి; వరద నీరు తగిలిన ఆహారాన్ని వదిలివేయండి.",
          "పునరుద్ధరణ మరియు బీమా క్లెయిమ్‌ల కోసం నష్టపోయిన ఆస్తి ఫోటోలు తీసి భద్రపరచండి."
        ],
        hi: [
          "अधिकारियों द्वारा सड़क और इमारत सुरक्षित घोषित करने तक वापस न लौटें।",
          "पानी उबालकर या शुद्ध करके ही पिएँ और बाढ़ के पानी के संपर्क में आए भोजन को फेंक दें।",
          "पुनर्वास और बीमा दावों के लिए क्षतिग्रस्त संपत्ति की साफ़ तस्वीरें सहेजें।"
        ]
      }
    },
    {
      slug: "earthquakes",
      group: "natural",
      groupLabel: "Natural Disaster",
      risk: "moderate",
      riskLabel: "Moderate Risk",
      badgeClass: "badge-blue",
      accent: "blue",
      icon: "activity",
      source: "NDMA Earthquake Preparedness Handbook (Sample Entry)",
      lastUpdated: "2026-12-28 14:20 IST",
      isSampleData: true,
      title: { en: "Earthquakes", te: "భూకంపాలు", hi: "भूकंप" },
      summary: {
        en: "Sudden shaking of the ground caused by movement in Earth's crust, often followed by aftershocks.",
        te: "భూమి లోపలి పొరల కదలికల వల్ల అకస్మాత్తుగా భూమి కంపించడం మరియు ఆ తర్వాత వచ్చే ప్రకంపనలు.",
        hi: "पृथ्वी की सतह के नीचे हलचल से अचानक होने वाला कंपन, जिसके बाद आफ्टरशॉक भी आ सकते हैं।"
      },
      causes: {
        en: [
          "Tectonic plate movement along underground fault lines",
          "Sudden release of built-up stress inside Earth's crust",
          "Volcanic or deep underground geological activity"
        ],
        te: [
          "భూగర్భ ఫాల్ట్ లైన్లలో టెక్టోనిక్ ప్లేట్ల కదలిక",
          "భూమి లోపల పేరుకుపోయిన ఒత్తిడి అకస్మాత్తుగా విడుదల కావడం",
          "అగ్నిపర్వత లేదా భూగర్భ భౌగోళిక మార్పులు"
        ],
        hi: [
          "भूमिगत फॉल्ट लाइनों पर टेक्टॉनिक प्लेटों की गति",
          "पृथ्वी के भीतर जमा दबाव का अचानक मुक्त होना",
          "ज्वालामुखीय या गहरी भूगर्भीय गतिविधि"
        ]
      },
      warningSigns: [
        "Earthquakes occur with little or no advance warning",
        "Low rumbling sound followed immediately by ground vibration",
        "Hanging lights, fans, or water in glasses suddenly swaying"
      ],
      prevention: [
        "Anchor tall cupboards, bookshelves, and water heaters to walls",
        "Follow earthquake-resistant building codes when constructing or renovating",
        "Conduct family and school Drop, Cover, and Hold On drills"
      ],
      precautions: [
        "Never run outdoors or use elevators while shaking is underway",
        "Keep sturdy shoes and a torch beside your bed",
        "Stay away from windows, mirrors, balconies, and overhead wires"
      ],
      before: {
        en: [
          "Secure heavy furniture and store breakable items on lower shelves.",
          "Identify safe indoor spots under sturdy tables or against interior load-bearing walls.",
          "Keep an emergency whistle and first-aid kit accessible."
        ],
        te: [
          "భారీ ఫర్నీచర్‌ను గోడకు బిగించి, పగిలే వస్తువులను క్రింది అరలలో ఉంచండి.",
          "బలమైన టేబుల్ కింద లేదా లోపలి గోడల వద్ద సురక్షిత ప్రదేశాలను గుర్తించండి.",
          "అత్యవసర విజిల్ మరియు ప్రథమ చికిత్స కిట్‌ను అందుబాటులో ఉంచండి."
        ],
        hi: [
          "भारी फर्नीचर को दीवार से बाँधकर रखें और टूटने वाला सामान निचली शेल्फ पर रखें।",
          "मज़बूत मेज़ के नीचे या भीतरी दीवार के पास सुरक्षित स्थान पहचानें।",
          "सीटी और प्राथमिक चिकित्सा किट आसान पहुँच में रखें।"
        ]
      },
      during: {
        en: [
          "DROP to your hands and knees, COVER your head and neck, and HOLD ON until shaking stops.",
          "If outdoors, move calmly to an open space away from buildings, trees, streetlights, and power lines.",
          "If driving, pull over safely clear of bridges, flyovers, and overhead signs; stay inside."
        ],
        te: [
          "వంగండి (DROP), తల & మెడను కవర్ చేయండి (COVER), కదలిక ఆగే వరకు గట్టిగా పట్టుకోండి (HOLD ON).",
          "బయట ఉంటే భవనాలు, చెట్లు, విద్యుత్ స్తంభాలకు దూరంగా ఖాళీ ప్రదేశానికి వెళ్లండి.",
          "డ్రైవింగ్‌లో ఉంటే వంతెనలు, ఫ్లైఓవర్లకు దూరంగా వాహనాన్ని ఆపి లోపలే ఉండండి."
        ],
        hi: [
          "झुकें (DROP), सिर और गर्दन ढकें (COVER), और कंपन रुकने तक पकड़े रहें (HOLD ON)।",
          "बाहर होने पर इमारतों, पेड़ों और बिजली के तारों से दूर खुले स्थान पर जाएँ।",
          "वाहन चला रहे हों तो पुल या फ्लाईओवर से दूर सुरक्षित रोककर अंदर ही रहें।"
        ]
      },
      after: {
        en: [
          "Expect aftershocks — repeat Drop, Cover, and Hold On if shaking resumes.",
          "Check for gas leaks by smell only; never strike a match or flip light switches if gas is suspected.",
          "Use SMS text messages instead of voice calls to keep networks open for emergency responders."
        ],
        te: [
          "ఆఫ్టర్‌షాక్‌లు రావచ్చు — మళ్లీ కదలిక వస్తే Drop, Cover, Hold On పాటించండి.",
          "గ్యాస్ లీకేజీ వాసన వస్తే అగ్గిపుల్ల వెలిగించకండి లేదా విద్యుత్ స్విచ్‌లు వేయకండి.",
          "లైన్లు బిజీ కాకుండా వాయిస్ కాల్స్‌కు బదులు SMS సందేశాలు వాడండి."
        ],
        hi: [
          "आफ्टरशॉक आ सकते हैं — दोबारा कंपन होने पर Drop, Cover, Hold On दोहराएँ।",
          "गैस की गंध आने पर माचिस न जलाएँ और बिजली के स्विच न छुएँ।",
          "आपातकालीन सेवाओं के लिए लाइनें खाली रखने हेतु कॉल के बजाय SMS का उपयोग करें।"
        ]
      }
    },
    {
      slug: "cyclones",
      group: "natural",
      groupLabel: "Natural Disaster",
      risk: "critical",
      riskLabel: "Critical Risk",
      badgeClass: "badge-red",
      accent: "red",
      icon: "wind",
      source: "IMD / Coastal SDMA Cyclone Advisory (Sample Entry)",
      lastUpdated: "2026-12-30 09:40 IST",
      isSampleData: true,
      title: { en: "Cyclones", te: "తుఫానులు", hi: "चक्रवात" },
      summary: {
        en: "Rotating tropical storms bringing extreme winds, torrential rain, and dangerous coastal storm surges.",
        te: "భారీ గాలులు, కుండపోత వర్షం మరియు తీరప్రాంత అలల ఉద్ధృతిని తెచ్చే తీవ్ర తుఫానులు.",
        hi: "तेज़ घूमती हवाओं, मूसलाधार बारिश और खतरनाक तटीय समुद्री लहरों वाला तूफ़ान।"
      },
      causes: {
        en: [
          "Warm ocean surface water (typically above 26.5°C) fueling low-pressure systems",
          "High humidity and Earth's rotation forming swirling storm bands",
          "Seasonal atmospheric disturbances in the Bay of Bengal and Arabian Sea"
        ],
        te: [
          "వెచ్చని సముద్ర ఉపరితల నీరు (26.5°C పైగా) అల్పపీడనాన్ని ఏర్పరచడం",
          "అధిక తేమ మరియు భూమి భ్రమణం వల్ల సుడిగాలి వలయాలు ఏర్పడటం",
          "బంగాళాఖాతం మరియు అరేబియా సముద్రంలో వాతావరణ మార్పులు"
        ],
        hi: [
          "गर्म समुद्री सतह (26.5°C से अधिक) से निम्न दबाव क्षेत्र बनना",
          "अधिक नमी और पृथ्वी के घूर्णन से तेज़ चक्रवाती हवाएँ बनना",
          "बंगाल की खाड़ी और अरब सागर में मौसमी विक्षोभ"
        ]
      },
      warningSigns: [
        "Official Cyclone Watch, Alert, or Landfall Warning bulletins from IMD",
        "Unusually high swells, dark horizon walls, and rapidly dropping barometric pressure",
        "Strong gusty winds shifting direction sharply"
      ],
      prevention: [
        "Trim weak tree branches near roofs and power lines before storm season",
        "Reinforce shutters, roof sheets, and drainage channels",
        "Keep community cyclone shelters mapped and stocked ahead of time"
      ],
      precautions: [
        "Do NOT step outside during the calm 'eye' of the cyclone — violent winds return quickly",
        "Stay away from coastal beaches, harbours, and fallen overhead cables",
        "Avoid relying on unverified rumours; follow IMD and district administration notices"
      ],
      before: {
        en: [
          "Charge all phones and power banks; store potable water for at least 3–4 days.",
          "Tie down or bring indoors loose items like water tanks, tin sheets, and flowerpots.",
          "Evacuate early if authorities issue a coastal evacuation advisory."
        ],
        te: [
          "ఫోన్లు, పవర్ బ్యాంకులు పూర్తిగా ఛార్జ్ చేసి, 3-4 రోజులకు సరిపడా త్రాగునీరు నిల్వ చేయండి.",
          "బయట ఉన్న వదులైన వస్తువులు, కుండీలు, రేకులను సురక్షితంగా కట్టండి లేదా లోపల ఉంచండి.",
          "తీరప్రాంత ఖాళీ ఆదేశాలు వస్తే ఆలస్యం చేయకుండా సురక్షిత ఆశ్రయానికి వెళ్లండి."
        ],
        hi: [
          "फ़ोन और पावर बैंक चार्ज रखें तथा 3-4 दिन का पीने का पानी जमा करें।",
          "बाहर रखी ढीली वस्तुओं, गमलों और टीन शेड को सुरक्षित बाँध दें या अंदर रखें।",
          "प्रशासन द्वारा निकासी आदेश मिलने पर समय रहते सुरक्षित आश्रय जाएँ।"
        ]
      },
      during: {
        en: [
          "Stay indoors in the strongest interior room away from glass windows and doors.",
          "Keep listening to battery radio or official low-bandwidth bulletins for updates.",
          "Switch off electrical appliances to protect against surges and short circuits."
        ],
        te: [
          "గాజు కిటికీలు, తలుపులకు దూరంగా ఇంటి లోపలి బలమైన గదిలో ఉండండి.",
          "అధికారిక సమాచారం కోసం రేడియో లేదా ప్రభుత్వ బులిటెన్లను వినండి.",
          "షార్ట్ సర్క్యూట్ నివారణకు విద్యుత్ ఉపకరణాలను ఆపివేయండి."
        ],
        hi: [
          "काँच की खिड़कियों और दरवाज़ों से दूर घर के मज़बूत भीतरी कमरे में रहें।",
          "ताज़ा जानकारी के लिए बैटरी रेडियो या आधिकारिक बुलेटिन सुनते रहें।",
          "शॉर्ट सर्किट से बचने के लिए बिजली के उपकरण बंद कर दें।"
        ]
      },
      after: {
        en: [
          "Wait for the official 'All Clear' notice before travelling or returning home.",
          "Watch out for broken glass, fallen wires, unstable walls, and displaced snakes.",
          "Check on elderly neighbours and report blocked roads to municipal authorities."
        ],
        te: [
          "అధికారికంగా 'సురక్షితం' అని ప్రకటించే వరకు ప్రయాణాలు చేయకండి.",
          "పడిన విద్యుత్ తీగలు, పగిలిన గాజులు మరియు పాముల పట్ల అప్రమత్తంగా ఉండండి.",
          "వృద్ధుల యోగక్షేమాలు తెలుసుకొని, మూసుకుపోయిన రోడ్ల గురించి అధికారులకు తెలియజేయండి."
        ],
        hi: [
          "आधिकारिक 'ऑल क्लियर' सूचना मिलने से पहले बाहर न निकलें।",
          "टूटे तार, काँच, कमज़ोर दीवारों और साँपों से सावधान रहें।",
          "बुज़ुर्ग पड़ोसियों का हाल जानें और अवरुद्ध सड़कों की सूचना अधिकारियों को दें।"
        ]
      }
    },
    {
      slug: "landslides",
      group: "natural",
      groupLabel: "Natural Disaster",
      risk: "high",
      riskLabel: "High Risk",
      badgeClass: "badge-orange",
      accent: "orange",
      icon: "mountain",
      source: "GSI / NDMA Landslide Safety Guidelines (Sample Entry)",
      lastUpdated: "2026-12-27 16:00 IST",
      isSampleData: true,
      title: { en: "Landslides", te: "కొండచరియలు విరిగిపడటం", hi: "भूस्खलन" },
      summary: {
        en: "Downslope movement of rock, soil, or mud, often triggered by heavy rain on steep or unstable terrain.",
        te: "భారీ వర్షాల వల్ల కొండలపై నుండి మట్టి, రాళ్లు జారిపడటం.",
        hi: "भारी बारिश या अस्थिर ढलानों के कारण चट्टानों, मिट्टी और मलबे का तेज़ी से नीचे खिसकना।"
      },
      causes: {
        en: [
          "Intense or prolonged rainfall saturating hillside soil",
          "Unplanned road cutting, mining, or deforestation on slopes",
          "Earthquake tremors loosening rocky hillsides"
        ],
        te: [
          "కొండ ప్రాంతాల్లో భారీ వర్షాలతో మట్టి నానిపోవడం",
          "అనధికార తవ్వకాలు, చెట్ల నరికివేత మరియు రోడ్ల కటింగ్",
          "భూకంప ప్రకంపనల వల్ల రాళ్లు వదులు కావడం"
        ],
        hi: [
          "लगातार बारिश से पहाड़ी मिट्टी का अत्यधिक गीला और भारी होना",
          "ढलानों पर पेड़ों की कटाई, खनन या असुरक्षित सड़क निर्माण",
          "भूकंप के झटकों से चट्टानों का ढीला पड़ना"
        ]
      },
      warningSigns: [
        "New cracks in walls, pavements, or hillside soil",
        "Tilted trees, electric poles, or retaining walls",
        "Sudden muddy water oozing from slopes or faint rumbling sounds"
      ],
      prevention: [
        "Protect natural vegetation and plant deep-rooted trees on slopes",
        "Maintain retaining walls and hillside drainage channels",
        "Avoid constructing homes directly below steep overhangs or drainage gullies"
      ],
      precautions: [
        "Avoid hill roads during intense night rains and red alerts",
        "Never park near cut rock faces or debris chutes",
        "Listen carefully for falling pebbles — they often precede larger slides"
      ],
      before: {
        en: [
          "Know the local evacuation path leading away from slope valleys (not along the gully).",
          "Inspect retaining walls and rainwater drains before monsoon onset.",
          "Alert local authorities immediately if you notice fresh hillside cracks."
        ],
        te: [
          "లోయ మార్గాల్లో కాకుండా పక్కకు వెళ్లే సురక్షిత మార్గాన్ని ముందుగా గుర్తించండి.",
          "వర్షాకాలానికి ముందే రక్షణ గోడలు, నీటి కాలువలను పరిశీలించండి.",
          "కొండలపై కొత్త పగుళ్లు కనిపిస్తే వెంటనే అధికారులకు తెలియజేయండి."
        ],
        hi: [
          "नाले या घाटी के बजाय सुरक्षित बगल के निकासी मार्ग को पहले पहचानें।",
          "मानसून से पहले रिटेनिंग दीवारों और नालियों की जाँच करें।",
          "ढलान पर नई दरारें दिखें तो तुरंत स्थानीय प्रशासन को सूचित करें।"
        ]
      },
      during: {
        en: [
          "Move quickly sideways out of the debris path rather than trying to outrun it downhill.",
          "If escape is impossible, curl into a tight ball protecting your head and neck.",
          "Do not cross bridges or roads covered in mud and boulders."
        ],
        te: [
          "మట్టి ప్రవాహానికి ఎదురుగా కాకుండా పక్క వైపు వేగంగా తప్పుకోండి.",
          "తప్పించుకోలేని పరిస్థితిలో తల & మెడను చేతులతో గట్టిగా కప్పుకోండి.",
          "బురద, రాళ్లు పడిన రోడ్లను లేదా వంతెనలను దాటే ప్రయత్నం చేయకండి."
        ],
        hi: [
          "मलबे के रास्ते में नीचे भागने के बजाय तेज़ी से किनारे की ओर हटें।",
          "यदि बचना संभव न हो तो शरीर सिकोड़कर सिर और गर्दन को ढक लें।",
          "मिट्टी या चट्टानों से ढकी सड़कों या पुलों को पार न करें।"
        ]
      },
      after: {
        en: [
          "Stay away from the slide zone — secondary slides often follow.",
          "Watch for broken utility poles, gas lines, and damaged road edges.",
          "Help direct authorities to anyone suspected missing without stepping onto loose debris."
        ],
        te: [
          "మళ్లీ కొండచరియలు విరిగే ప్రమాదం ఉన్నందున ఆ ప్రాంతానికి దూరంగా ఉండండి.",
          "విరిగిపడిన విద్యుత్ స్తంభాలు మరియు దెబ్బతిన్న రోడ్డు అంచుల పట్ల జాగ్రత్తగా ఉండండి.",
          "మట్టిపైకి వెళ్లకుండా అధికారులకు సమాచారం అందించండి."
        ],
        hi: [
          "दोबारा भूस्खलन हो सकता है, इसलिए प्रभावित क्षेत्र से दूर रहें।",
          "टूटे बिजली खंभों, गैस लाइनों और कमज़ोर सड़क किनारों से सतर्क रहें।",
          "ढीले मलबे पर न चढ़ें और लापता लोगों की जानकारी अधिकारियों को दें।"
        ]
      }
    },
    {
      slug: "fire-accidents",
      group: "safety",
      groupLabel: "Safety & Medical",
      risk: "high",
      riskLabel: "High Risk",
      badgeClass: "badge-orange",
      accent: "red",
      icon: "flame",
      source: "State Fire & Emergency Services Guide (Sample Entry)",
      lastUpdated: "2026-12-29 18:30 IST",
      isSampleData: true,
      title: { en: "Fire Accidents", te: "అగ్ని ప్రమాదాలు", hi: "आग दुर्घटनाएँ" },
      summary: {
        en: "Residential, commercial, or outdoor fires producing extreme heat and toxic smoke.",
        te: "ఇళ్లు, కార్యాలయాలు లేదా బయట సంభవించే అగ్ని ప్రమాదాలు మరియు విషపూరిత పొగ.",
        hi: "घरों, इमारतों या बाहरी इलाकों में लगने वाली आग, तीव्र गर्मी और ज़हरीला धुआँ।"
      },
      causes: {
        en: [
          "Overloaded electrical sockets, faulty wiring, or unattended appliances",
          "LPG gas cylinder leaks or unattended cooking flames",
          "Careless storage of flammable fuels, chemicals, or dry waste"
        ],
        te: [
          "ఓవర్‌లోడ్ అయిన విద్యుత్ సాకెట్లు లేదా దెబ్బతిన్న వైరింగ్",
          "LPG గ్యాస్ లీకేజీ లేదా వంటగదిలో నిర్లక్ష్యం",
          "మండే స్వభావం ఉన్న ఇంధనాలు, రసాయనాల అసురక్షిత నిల్వ"
        ],
        hi: [
          "ओवरलोडेड बिजली सॉकेट, ख़राब वायरिंग या चालू उपकरण छोड़ देना",
          "एलपीजी गैस रिसाव या लापरवाही से खाना पकाना",
          "ज्वलनशील ईंधन या रसायनों का असुरक्षित भंडारण"
        ]
      },
      warningSigns: [
        "Burning smell, flickering lights, or warm electrical switchboards",
        "Hissing sound or rotten-egg odour near LPG cylinders",
        "Visible smoke plumes or triggered smoke alarms"
      ],
      prevention: [
        "Service electrical wiring and replace cracked LPG hoses regularly",
        "Keep a serviced ABC fire extinguisher in kitchens, offices, and hallways",
        "Never block stairwells or emergency exit doors"
      ],
      precautions: [
        "NEVER use elevators during a fire emergency",
        "Do NOT throw water on grease, oil, or electrical fires",
        "Test closed doors with the back of your hand before opening"
      ],
      before: {
        en: [
          "Identify at least two escape routes from every room or floor.",
          "Learn the PASS method for fire extinguishers: Pull, Aim, Squeeze, Sweep.",
          "Keep emergency number 101 / 112 clearly visible in kitchens and workplaces."
        ],
        te: [
          "ప్రతి గది లేదా అంతస్తు నుండి కనీసం రెండు బయటకు వెళ్లే మార్గాలను గుర్తించండి.",
          "ఫైర్ ఎక్స్‌టింగ్విషర్ వాడకం (PASS: Pull, Aim, Squeeze, Sweep) తెలుసుకోండి.",
          "101 / 112 నంబర్లను వంటగది, కార్యాలయాల్లో కనిపించేలా ఉంచండి."
        ],
        hi: [
          "हर कमरे या मंज़िल से कम से कम दो बाहर निकलने के रास्ते पहचानें।",
          "अग्निशामक उपयोग की PASS विधि सीखें: Pull, Aim, Squeeze, Sweep।",
          "रसोई और कार्यस्थल पर 101 / 112 नंबर साफ़ दिखाई देने वाली जगह लगाएँ।"
        ]
      },
      during: {
        en: [
          "Shout to alert everyone, crawl low beneath smoke, and close doors behind you to slow flames.",
          "If clothes catch fire: STOP, DROP, and ROLL while covering your face.",
          "Call Fire & Rescue (101 or 112) from a safe outdoor assembly point."
        ],
        te: [
          "అందరినీ అప్రమత్తం చేసి, పొగ కింద వంగి నడవండి; మంటలు వ్యాపించకుండా తలుపులు మూయండి.",
          "బట్టలకు నిప్పు అంటుకుంటే: ఆగండి, పడుకోండి, దొర్లండి (STOP, DROP, ROLL).",
          "బయట సురక్షిత ప్రాంతం నుండి 101 లేదా 112కు కాల్ చేయండి."
        ],
        hi: [
          "सभी को सचेत करें, धुएँ के नीचे झुककर चलें और आग रोकने हेतु पीछे के दरवाज़े बंद करें।",
          "कपड़ों में आग लगे तो रुकें, लेटें और लुढ़कें (STOP, DROP, ROLL)।",
          "बाहर सुरक्षित स्थान से 101 या 112 पर कॉल करें।"
        ]
      },
      after: {
        en: [
          "Never re-enter a burned structure until fire officials confirm it is safe.",
          "Seek medical check-up even for mild smoke inhalation or minor burns.",
          "Preserve fire service reports and photos for insurance and recovery assistance."
        ],
        te: [
          "అగ్నిమాపక అధికారులు అనుమతించే వరకు దెబ్బతిన్న భవనంలోకి తిరిగి వెళ్లకండి.",
          "కొద్దిగా పొగ పీల్చినా లేదా చిన్న కాలిన గాయాలైనా వైద్యుడిని సంప్రదించండి.",
          "బీమా, సహాయం కోసం ఫైర్ రిపోర్ట్ మరియు ఫోటోలను భద్రపరచండి."
        ],
        hi: [
          "दमकल अधिकारियों की अनुमति के बिना जली इमारत में वापस न जाएँ।",
          "हल्का धुआँ निगलने या मामूली जलन होने पर भी डॉक्टरी जाँच कराएँ।",
          "बीमा और राहत सहायता के लिए रिपोर्ट व तस्वीरें सुरक्षित रखें।"
        ]
      }
    },
    {
      slug: "road-accidents",
      group: "safety",
      groupLabel: "Safety & Medical",
      risk: "high",
      riskLabel: "High Risk",
      badgeClass: "badge-orange",
      accent: "orange",
      icon: "car",
      source: "MoRTH Good Samaritan & Road Safety Guide (Sample Entry)",
      lastUpdated: "2026-12-26 11:00 IST",
      isSampleData: true,
      title: { en: "Road Accidents", te: "రోడ్డు ప్రమాదాలు", hi: "सड़क दुर्घटनाएँ" },
      summary: {
        en: "Collisions involving vehicles or pedestrians requiring calm scene safety and prompt medical help.",
        te: "వాహనాలు లేదా పాదచారుల ప్రమాదాలు — ఘటనా స్థలంలో భద్రత మరియు తక్షణ వైద్య సహాయం.",
        hi: "वाहनों या पैदल यात्रियों की दुर्घटनाएँ, जिनमें सुरक्षित घेराबंदी और त्वरित चिकित्सा मदद ज़रूरी है।"
      },
      causes: {
        en: [
          "Overspeeding, distracted driving, or driving under fatigue/alcohol",
          "Poor visibility during fog, heavy rain, or unlit highways",
          "Ignoring seatbelts, helmets, traffic signals, or lane discipline"
        ],
        te: [
          "అతివేగం, మొబైల్ వాడకం లేదా మద్యం/అలసటతో డ్రైవింగ్",
          "మంచు, భారీ వర్షం లేదా రాత్రి వేళల్లో తగిన వెలుతురు లేకపోవడం",
          "హెల్మెట్, సీట్‌బెల్ట్ మరియు ట్రాఫిక్ నియమాలు పాటించకపోవడం"
        ],
        hi: [
          "तेज़ रफ़्तार, ध्यान भटकना या थकान/नशे में वाहन चलाना",
          "कोहरे, भारी बारिश या अंधेरे में कम दृश्यता",
          "हेलमेट, सीटबेल्ट और ट्रैफ़िक नियमों की अनदेखी"
        ]
      },
      warningSigns: [
        "Sharp braking sounds, hazard lights ahead, or sudden highway congestion",
        "Debris, shattered glass, or leaking fuel on the roadway",
        "Injured individuals trapped or lying on active lanes"
      ],
      prevention: [
        "Wear certified helmets and fasten seatbelts for all passengers",
        "Follow speed limits and avoid mobile phone usage while driving",
        "Keep a reflective warning triangle and basic first-aid kit in vehicles"
      ],
      precautions: [
        "Do NOT crowd the accident scene or block approaching ambulances",
        "Do NOT move someone with suspected neck/spinal injury unless there is immediate fire danger",
        "Do NOT remove a helmet roughly from an unconscious motorcyclist"
      ],
      before: {
        en: [
          "Save ambulance number 108 and emergency 112 in speed dial.",
          "Check brakes, tyres, lights, and wipers regularly before long trips.",
          "Store your blood group and emergency contact card in your wallet or phone lock screen."
        ],
        te: [
          "108 మరియు 112 నంబర్లను స్పీడ్ డయల్‌లో సేవ్ చేయండి.",
          "దూర ప్రయాణాలకు ముందే బ్రేకులు, టైర్లు, లైట్లు సరిచూసుకోండి.",
          "మీ బ్లడ్ గ్రూప్ మరియు అత్యవసర కాంటాక్ట్ కార్డును వాలెట్‌లో ఉంచండి."
        ],
        hi: [
          "108 और 112 नंबर स्पीड डायल में सहेजें।",
          "लंबी यात्रा से पहले ब्रेक, टायर, लाइट और वाइपर की जाँच करें।",
          "अपना ब्लड ग्रुप और आपातकालीन संपर्क विवरण वॉलेट या फ़ोन में रखें।"
        ]
      },
      during: {
        en: [
          "Turn on hazard lights, move yourself off active lanes, and place a warning triangle behind the scene.",
          "Call 108 / 112 immediately with clear landmark location and number of injured persons.",
          "Control severe bleeding with firm, clean cloth pressure while keeping the person calm and warm."
        ],
        te: [
          "హజార్డ్ లైట్లు వేసి, వాహనాన్ని పక్కకు తీసి హెచ్చరిక త్రిభుజాన్ని ఉంచండి.",
          "ఖచ్చితమైన ప్రదేశం, గాయపడిన వారి సంఖ్యతో వెంటనే 108 / 112కు కాల్ చేయండి.",
          "తీవ్ర రక్తస్రావం ఉంటే శుభ్రమైన గుడ్డతో గట్టిగా నొక్కి పట్టి ప్రశాంతంగా ఉంచండి."
        ],
        hi: [
          "हैज़र्ड लाइट जलाएँ, सुरक्षित किनारे पर हटें और पीछे चेतावनी त्रिकोण रखें।",
          "सटीक स्थान व घायलों की संख्या बताकर तुरंत 108 / 112 पर कॉल करें।",
          "तेज़ रक्तस्राव होने पर साफ़ कपड़े से दबाकर रोकें और घायल को शांत रखें।"
        ]
      },
      after: {
        en: [
          "Cooperate calmly with police and medical responders (Good Samaritan guidelines protect helpers).",
          "Keep photos/dashcam notes for insurance or official accident records if safe.",
          "Clear broken debris only after traffic police secure the road."
        ],
        te: [
          "పోలీసులు, వైద్య సిబ్బందికి సహకరించండి (Good Samaritan చట్టం సహాయకులను రక్షిస్తుంది).",
          "బీమా, నివేదికల కోసం సురక్షితంగా ఉంటే ఫోటోలు సేకరించండి.",
          "పోలీసులు ట్రాఫిక్ నియంత్రించిన తర్వాత మాత్రమే రోడ్డు శుభ్రం చేయండి."
        ],
        hi: [
          "पुलिस और मेडिकल टीम का सहयोग करें (गुड समैरिटन नियम मददगारों की सुरक्षा करते हैं)।",
          "सुरक्षित होने पर बीमा या रिपोर्ट के लिए ज़रूरी जानकारी/फ़ोटो सहेजें।",
          "ट्रैफ़िक पुलिस के सुरक्षित करने के बाद ही मलबा हटाएँ।"
        ]
      }
    },
    {
      slug: "medical-emergencies",
      group: "safety",
      groupLabel: "Safety & Medical",
      risk: "critical",
      riskLabel: "Critical Risk",
      badgeClass: "badge-red",
      accent: "red",
      icon: "heart",
      source: "Indian Red Cross First-Aid Reference (Sample Entry)",
      lastUpdated: "2026-12-30 08:50 IST",
      isSampleData: true,
      title: { en: "Medical Emergencies", te: "వైద్య అత్యవసరాలు", hi: "चिकित्सा आपातकाल" },
      summary: {
        en: "Sudden life-threatening health events like heart attack, stroke, severe bleeding, choking, or heatstroke.",
        te: "గుండెపోటు, పక్షవాతం, తీవ్ర రక్తస్రావం, ఊపిరాడకపోవడం లేదా వడదెబ్బ వంటి అత్యవసర పరిస్థితులు.",
        hi: "हृदयघात, स्ट्रोक, तेज़ रक्तस्राव, दम घुटना या लू जैसी अचानक गंभीर स्वास्थ्य स्थितियाँ।"
      },
      causes: {
        en: [
          "Cardiovascular blockage, severe allergic reaction, or sudden asthma attack",
          "Extreme heat exposure causing dehydration and heatstroke",
          "Falls, deep wounds, choking, or accidental poisoning"
        ],
        te: [
          "గుండె సమస్యలు, తీవ్ర అలర్జీ లేదా ఆస్తమా దాడి",
          "అధిక ఎండ, నీటి లోపం వల్ల వచ్చే వడదెబ్బ",
          "పడిపోవడం, లోతైన గాయాలు లేదా విషప్రభావం"
        ],
        hi: [
          "हृदय रोग, गंभीर एलर्जी या अस्थमा का दौरा",
          "अत्यधिक गर्मी और निर्जलीकरण से लू लगना",
          "गिरना, गहरे घाव, दम घुटना या दुर्घटना से विषाक्तता"
        ]
      },
      warningSigns: [
        "Chest pain/pressure spreading to arm, jaw, or back with sweating",
        "FAST signs of stroke: Face drooping, Arm weakness, Speech difficulty — Time to call 108",
        "Unresponsiveness, blue lips, noisy gasping, or uncontrolled bleeding"
      ],
      prevention: [
        "Attend basic first-aid and CPR awareness training",
        "Keep a well-stocked, unexpired home first-aid kit and daily prescriptions",
        "Stay hydrated during heatwaves and manage chronic conditions with regular check-ups"
      ],
      precautions: [
        "Never give food or liquids to an unconscious or drowsy person",
        "Do not administer unprescribed medicines during an emergency",
        "Wash hands or wear clean gloves before treating open wounds"
      ],
      before: {
        en: [
          "Maintain an updated list of family allergies, blood groups, and medications.",
          "Know the locations of the nearest verified hospital and 24/7 blood bank.",
          "Ensure elderly members have easy access to charged phones and caregiver numbers."
        ],
        te: [
          "కుటుంబ సభ్యుల అలర్జీలు, బ్లడ్ గ్రూప్ మరియు మందుల జాబితాను సిద్ధంగా ఉంచండి.",
          "సమీపంలో ఉన్న ధృవీకరించిన ఆసుపత్రి మరియు 24/7 బ్లడ్ బ్యాంక్ స్థలాన్ని తెలుసుకోండి.",
          "వృద్ధులకు ఛార్జ్ చేసిన ఫోన్ మరియు సంరక్షకుల నంబర్లు అందుబాటులో ఉండేలా చూడండి."
        ],
        hi: [
          "परिवार के सभी सदस्यों की एलर्जी, ब्लड ग्रुप और दवाइयों की सूची तैयार रखें।",
          "नज़दीकी सत्यापित अस्पताल और 24/7 ब्लड बैंक का स्थान जानें।",
          "बुज़ुर्गों के पास चार्ज फ़ोन और देखभालकर्ता के नंबर हमेशा रखें।"
        ]
      },
      during: {
        en: [
          "Call 108 / 112 immediately and clearly state symptoms and exact address.",
          "Check responsiveness and breathing; if trained and breathing has stopped, start CPR.",
          "Loosen tight clothing, keep bystanders back for airflow, and stay with the patient until help arrives."
        ],
        te: [
          "వెంటనే 108 / 112కు కాల్ చేసి లక్షణాలు మరియు ఖచ్చితమైన చిరునామా చెప్పండి.",
          "స్పృహ మరియు శ్వాసను పరిశీలించండి; శిక్షణ ఉంటే, శ్వాస ఆగినట్లయితే CPR ప్రారంభించండి.",
          "బిగుతు బట్టలను వదులు చేసి, గాలి తగిలేలా చూస్తూ సహాయం వచ్చే వరకు దగ్గరే ఉండండి."
        ],
        hi: [
          "तुरंत 108 / 112 पर कॉल करें और लक्षण तथा सही पता बताएँ।",
          "होश और साँस जाँचें; यदि साँस बंद हो और प्रशिक्षण हो तो CPR शुरू करें।",
          "कसे कपड़े ढीले करें, भीड़ हटाएँ और मदद आने तक मरीज़ के पास रहें।"
        ]
      },
      after: {
        en: [
          "Share complete symptom onset time and medicines taken with emergency doctors.",
          "Follow post-discharge care plans and rest instructions carefully.",
          "Replenish any used supplies from your home first-aid kit."
        ],
        te: [
          "లక్షణాలు ప్రారంభమైన సమయం మరియు తీసుకున్న మందుల వివరాలను వైద్యులకు తెలియజేయండి.",
          "ఆసుపత్రి సూచనలు మరియు విశ్రాంతి నియమాలను పాటించండి.",
          "వాడిన ప్రథమ చికిత్స వస్తువులను తిరిగి కిట్‌లో భర్తీ చేయండి."
        ],
        hi: [
          "लक्षण शुरू होने का समय और ली गई दवाइयों की जानकारी डॉक्टर को दें।",
          "डिस्चार्ज के बाद दिए गए उपचार और आराम के निर्देशों का पालन करें।",
          "इस्तेमाल किए गए फ़र्स्ट-एड सामान को दोबारा किट में भर दें।"
        ]
      }
    },
    {
      slug: "chemical-hazards",
      group: "industrial",
      groupLabel: "Industrial & Local",
      risk: "critical",
      riskLabel: "Critical Risk",
      badgeClass: "badge-red",
      accent: "orange",
      icon: "flask",
      source: "NDMA Chemical Disaster Guidelines (Sample Entry)",
      lastUpdated: "2026-12-25 13:10 IST",
      isSampleData: true,
      title: { en: "Chemical Hazards", te: "రసాయన ప్రమాదాలు", hi: "रासायनिक खतरे" },
      summary: {
        en: "Toxic gas leaks, hazardous spills, or exposure to dangerous household/industrial chemicals.",
        te: "విష వాయువు లీకేజీలు, ప్రమాదకర రసాయనాల చిందటం లేదా రసాయన ప్రభావం.",
        hi: "ज़हरीली गैस रिसाव, खतरनाक रसायन फैलाव या घरेलू/औद्योगिक रसायनों का जोखिम।"
      },
      causes: {
        en: [
          "Pipeline, valve, or storage tank leaks during transport or handling",
          "Improper mixing of household cleaners (e.g., bleach + acid/ammonia)",
          "Poor ventilation or damaged chemical containers"
        ],
        te: [
          "పైప్‌లైన్, వాల్వ్ లేదా నిల్వ ట్యాంకుల లీకేజీలు",
          "ఇంటి శుభ్రత రసాయనాలను తప్పుగా కలపడం (ఉదా: బ్లీచ్ + యాసిడ్)",
          "తగిన గాలి లేకపోవడం లేదా దెబ్బతిన్న రసాయన డబ్బాలు"
        ],
        hi: [
          "पाइपलाइन, वाल्व या स्टोरेज टैंक से रिसाव",
          "घरेलू क्लीनर का गलत मिश्रण (जैसे ब्लीच + एसिड/अमोनिया)",
          "कम वेंटिलेशन या टूटे रासायनिक कंटेनर"
        ]
      },
      warningSigns: [
        "Sharp irritating odour, eye/throat burning, or sudden nausea",
        "Visible coloured vapour cloud, haze, or oily slick near drains",
        "Wilted plants, dead birds/insects, or official chemical sirens"
      ],
      prevention: [
        "Keep household chemicals labelled, sealed, and away from children",
        "Never mix bleach with toilet cleaners or ammonia products",
        "Ensure proper storage and hazard signage in workshops and labs"
      ],
      precautions: [
        "Do NOT walk toward a vapour cloud to investigate",
        "Move crosswind and uphill (many toxic gases pool in low areas)",
        "Never use open flames or switches near suspected volatile leaks"
      ],
      before: {
        en: [
          "Know if any chemical storage or industrial corridor lies near your locality.",
          "Keep wet-cloth / towel shelter-in-place basics and clear window sealing tape ready.",
          "Learn your district's siren signals and official alert channels."
        ],
        te: [
          "మీ ప్రాంతానికి దగ్గరలో రసాయన గోడౌన్లు లేదా ఫ్యాక్టరీలు ఉన్నాయో తెలుసుకోండి.",
          "కిటికీలను సీల్ చేయడానికి టేప్ మరియు తడి గుడ్డలను సిద్ధంగా ఉంచండి.",
          "జిల్లా సైరన్ సంకేతాలు మరియు అధికారిక హెచ్చరిక మాధ్యమాలను తెలుసుకోండి."
        ],
        hi: [
          "जानें कि क्या आपके क्षेत्र के पास कोई रासायनिक भंडारण या औद्योगिक मार्ग है।",
          "खिड़कियाँ बंद करने हेतु टेप और गीले कपड़े जैसी ज़रूरी चीज़ें तैयार रखें।",
          "ज़िले के सायरन संकेतों और आधिकारिक चेतावनी माध्यमों से परिचित रहें।"
        ]
      },
      during: {
        en: [
          "If told to shelter in place: go indoors, close all doors/windows, switch off AC/exhaust fans, and seal gaps with damp cloths.",
          "Cover mouth and nose with a wet cloth while evacuating crosswind away from the source.",
          "If exposed, rinse eyes/skin continuously with clean running water for 15–20 minutes and seek medical help."
        ],
        te: [
          "లోపలే ఉండమని చెబితే: తలుపులు, కిటికీలు మూసి, AC/ఎగ్జాస్ట్ ఫ్యాన్లు ఆపి తడి గుడ్డలతో ఖాళీలను మూయండి.",
          "గాలి దిశకు పక్కగా వెళ్లేటప్పుడు ముక్కు, నోటిని తడి గుడ్డతో కప్పుకోండి.",
          "రసాయనం తగిలితే 15-20 నిమిషాలు శుభ్రమైన నీటితో కడిగి వైద్య సహాయం పొందండి."
        ],
        hi: [
          "घर में रहने के आदेश पर खिड़कियाँ/दरवाज़े बंद करें, AC व एग्ज़ॉस्ट बंद कर गीले कपड़े से दरारें ढकें।",
          "बाहर निकलते समय हवा की दिशा के तिरछे जाएँ और मुँह/नाक गीले कपड़े से ढकें।",
          "संपर्क होने पर त्वचा/आँखों को 15-20 मिनट साफ़ पानी से धोकर चिकित्सा सहायता लें।"
        ]
      },
      after: {
        en: [
          "Ventilate buildings only after officials confirm outside air is safe.",
          "Discard exposed food, medicines, and unsealed drinking water.",
          "Report lingering odours or health symptoms promptly to local health authorities."
        ],
        te: [
          "బయటి గాలి సురక్షితమని అధికారులు ప్రకటించిన తర్వాతే గదులను తెరవండి.",
          "బహిర్గతమైన ఆహారం, మందులు మరియు తెరిచి ఉన్న నీటిని వదిలివేయండి.",
          "ఇంకా వాసన లేదా ఆరోగ్య సమస్యలు ఉంటే ఆరోగ్య అధికారులకు తెలియజేయండి."
        ],
        hi: [
          "अधिकारियों द्वारा हवा सुरक्षित घोषित करने के बाद ही कमरे हवादार करें।",
          "प्रभावित भोजन, दवाइयाँ और खुले पानी को नष्ट कर दें।",
          "लगातार गंध या स्वास्थ्य लक्षण दिखने पर तुरंत स्वास्थ्य विभाग को सूचित करें।"
        ]
      }
    },
    {
      slug: "industrial-accidents",
      group: "industrial",
      groupLabel: "Industrial & Local",
      risk: "high",
      riskLabel: "High Risk",
      badgeClass: "badge-orange",
      accent: "blue",
      icon: "factory",
      source: "NDMA Industrial Safety Framework (Sample Entry)",
      lastUpdated: "2026-12-24 15:40 IST",
      isSampleData: true,
      title: { en: "Industrial Accidents", te: "పారిశ్రామిక ప్రమాదాలు", hi: "औद्योगिक दुर्घटनाएँ" },
      summary: {
        en: "Factory fires, boiler explosions, structural collapses, or hazardous leaks affecting workers and nearby zones.",
        te: "ఫ్యాక్టరీ అగ్ని ప్రమాదాలు, బాయిలర్ పేలుళ్లు లేదా పరిసర ప్రాంతాలను ప్రభావితం చేసే లీకేజీలు.",
        hi: "फ़ैक्ट्री में आग, बॉयलर विस्फोट, ढाँचा गिरना या आस-पास के क्षेत्रों को प्रभावित करने वाला रिसाव।"
      },
      causes: {
        en: [
          "Equipment failure, over-pressurised boilers, or poor maintenance",
          "Electrical short circuits or ignition near combustible dust/vapours",
          "Lack of safety interlocks, training, or emergency drills"
        ],
        te: [
          "యంత్రాల లోపం, అధిక ఒత్తిడి లేదా సరైన నిర్వహణ లేకపోవడం",
          "మండే పదార్థాల వద్ద విద్యుత్ షార్ట్ సర్క్యూట్",
          "భద్రతా శిక్షణ మరియు మాక్ డ్రిల్స్ లోపం"
        ],
        hi: [
          "उपकरण की ख़राबी, अधिक दबाव वाले बॉयलर या खराब रखरखाव",
          "ज्वलनशील धूल या वाष्प के पास शॉर्ट सर्किट",
          "सुरक्षा प्रशिक्षण और आपातकालीन ड्रिल की कमी"
        ]
      },
      warningSigns: [
        "Continuous plant siren blasts or loud metallic bangs",
        "Dense black or chemical smoke rising from an industrial unit",
        "Official traffic cordons and evacuation announcements around industrial estates"
      ],
      prevention: [
        "Routine safety audits, PPE compliance, and clear hazard zoning",
        "Strict buffer zones separating factories from dense residential areas",
        "Regular community awareness briefings near industrial belts"
      ],
      precautions: [
        "Do NOT gather outside factory gates to watch or film",
        "Keep approach roads completely clear for fire tenders and hazmat teams",
        "Follow wind-direction evacuation alerts from district officials"
      ],
      before: {
        en: [
          "Know the emergency assembly points and alternative exit roads around your neighbourhood or workplace.",
          "Keep local district disaster control room (1077) and medical helpline (108) saved.",
          "Prepare basic masks, drinking water, and ID papers if living near industrial zones."
        ],
        te: [
          "మీ పని ప్రదేశం లేదా నివాస పరిసరాల్లో సురక్షిత సమావేశ స్థలాలను గుర్తించండి.",
          "జిల్లా విపత్తు కంట్రోల్ రూమ్ (1077) మరియు 108 నంబర్లను సేవ్ చేయండి.",
          "పారిశ్రామిక ప్రాంతాల సమీపంలో ఉంటే మాస్క్‌లు, నీరు, గుర్తింపు పత్రాలు సిద్ధంగా ఉంచండి."
        ],
        hi: [
          "अपने कार्यस्थल या मोहल्ले के सुरक्षित एकत्रित स्थल और वैकल्पिक रास्तों को जानें।",
          "ज़िला आपदा नियंत्रण कक्ष (1077) और 108 नंबर सहेजकर रखें।",
          "औद्योगिक क्षेत्र के पास रहने वाले लोग मास्क, पानी और पहचान पत्र तैयार रखें।"
        ]
      },
      during: {
        en: [
          "Evacuate promptly in the direction advised by emergency authorities (perpendicular to smoke plume).",
          "Close windows, switch off HVAC systems, and avoid outdoor exposure if advised to shelter indoors.",
          "Notify the plant emergency desk or 112 if you know of trapped individuals — do not attempt untrained rescue."
        ],
        te: [
          "అధికారులు సూచించిన దిశలో (పొగ ప్రవాహానికి పక్కగా) వెంటనే ఖాళీ చేయండి.",
          "లోపలే ఉండమని చెబితే కిటికీలు మూసి AC/వెంటిలేషన్ ఆపివేయండి.",
          "ఎవరైనా చిక్కుకున్నారని తెలిస్తే 112కు సమాచారం ఇవ్వండి — శిక్షణ లేకుండా రక్షణకు దిగకండి."
        ],
        hi: [
          "अधिकारियों द्वारा बताए गए सुरक्षित मार्ग (धुएँ की दिशा से तिरछे) से तुरंत निकलें।",
          "घर में रहने के निर्देश पर खिड़कियाँ बंद करें और AC/वेंटिलेशन बंद कर दें।",
          "किसी के फँसे होने की सूचना 112 पर दें — बिना प्रशिक्षण बचाव का प्रयास न करें।"
        ]
      },
      after: {
        en: [
          "Stay clear of cordoned blast or leak sites until safety clearance is published.",
          "Monitor drinking water advisories in surrounding wards.",
          "Document health symptoms, damaged windows, or property loss for compensation/recovery claims."
        ],
        te: [
          "అధికారిక అనుమతి వచ్చే వరకు ప్రమాద ప్రాంతానికి దూరంగా ఉండండి.",
          "పరిసర వార్డుల్లో త్రాగునీటి సూచనలను గమనించండి.",
          "ఆరోగ్య లక్షణాలు లేదా ఆస్తి నష్టాన్ని పునరుద్ధరణ క్లెయిమ్‌ల కోసం నమోదు చేయండి."
        ],
        hi: [
          "सुरक्षा मंज़ूरी मिलने तक घेराबंदी वाले क्षेत्र से दूर रहें।",
          "आस-पास के वार्डों में पीने के पानी से जुड़े निर्देशों का पालन करें।",
          "मुआवज़े और पुनर्वास के लिए स्वास्थ्य लक्षण या संपत्ति क्षति का विवरण सहेजें।"
        ]
      }
    },
    {
      slug: "local-emergencies",
      group: "industrial",
      groupLabel: "Industrial & Local",
      risk: "moderate",
      riskLabel: "Moderate Risk",
      badgeClass: "badge-blue",
      accent: "green",
      icon: "alert",
      source: "Community Resilience Handbook (Sample Entry)",
      lastUpdated: "2026-12-23 12:00 IST",
      isSampleData: true,
      title: { en: "Other Local Emergencies", te: "ఇతర స్థానిక అత్యవసరాలు", hi: "अन्य स्थानीय आपातस्थितियाँ" },
      summary: {
        en: "Heatwaves, lightning strikes, severe power/water outages, building collapses, and crowd safety incidents.",
        te: "వడదెబ్బ, పిడుగులు, విద్యుత్/నీటి అంతరాయాలు, భవన కూలిపోవడం లేదా రద్దీ ప్రమాదాలు.",
        hi: "लू (हीटवेव), आकाशीय बिजली, बिजली/पानी संकट, भवन गिरना या भीड़ सुरक्षा घटनाएँ।"
      },
      causes: {
        en: [
          "Extreme seasonal heatwaves or sudden thunderstorm lightning",
          "Aging infrastructure causing power outages or local wall collapses",
          "Unplanned overcrowding at public gatherings or narrow exits"
        ],
        te: [
          "తీవ్ర ఎండలు (వడదెబ్బ) లేదా ఆకస్మిక పిడుగులు",
          "పాత భవనాలు కూలడం లేదా దీర్ఘకాల విద్యుత్/నీటి అంతరాయాలు",
          "ప్రజా కార్యక్రమాలలో అధిక రద్దీ"
        ],
        hi: [
          "अत्यधिक गर्मी (लू) या अचानक बिजली गिरना",
          "जर्जर ढाँचे से दीवार गिरना या लंबा बिजली/पानी संकट",
          "सार्वजनिक आयोजनों में अत्यधिक भीड़"
        ]
      },
      warningSigns: [
        "IMD heatwave or lightning alerts on official weather apps",
        "Deep cracks, falling plaster, or leaning pillars in older structures",
        "Rising crowd density where exits begin narrowing"
      ],
      prevention: [
        "Avoid direct midday sun (12 PM – 4 PM) during heatwave advisories",
        "Avoid open fields, tall isolated trees, and metal poles during lightning",
        "Report unsafe walls, exposed wires, or blocked exits early to civic bodies"
      ],
      precautions: [
        "Check on elderly people, outdoor workers, and pets during extreme heat",
        "In dense crowds, note exits on arrival and move calmly toward side margins",
        "Keep torches, drinking water, and charged power banks for sudden outages"
      ],
      before: {
        en: [
          "Store ORS packets, drinking water, and backup battery lighting at home.",
          "Know your local ward office, municipal water board, and electricity helpline.",
          "Set up a simple family check-in plan when attending large festivals or markets."
        ],
        te: [
          "ఇంట్లో ORS ప్యాకెట్లు, త్రాగునీరు మరియు బ్యాటరీ లైట్లు సిద్ధంగా ఉంచండి.",
          "స్థానిక వార్డు ఆఫీసు, నీటి సరఫరా మరియు విద్యుత్ హెల్ప్‌లైన్ నంబర్లను తెలుసుకోండి.",
          "రద్దీగా ఉండే ప్రదేశాలకు వెళ్లినప్పుడు కుటుంబంతో కలిసే పాయింట్ ముందుగా నిర్ణయించండి."
        ],
        hi: [
          "घर में ORS पैकेट, पीने का पानी और बैकअप टॉर्च रखें।",
          "स्थानीय वार्ड कार्यालय, जल बोर्ड और बिजली हेल्पलाइन नंबर जानें।",
          "बड़े मेलों या भीड़ में जाने से पहले परिवार के मिलने का स्थान तय करें।"
        ]
      },
      during: {
        en: [
          "Heatwave: move to shade, drink ORS/water, and cool the neck/armpits with damp cloths.",
          "Lightning: take shelter inside sturdy enclosed buildings or hard-top vehicles.",
          "Power outage: unplug sensitive electronics, use torches instead of open candles near drapes."
        ],
        te: [
          "వడదెబ్బ: నీడలోకి వెళ్లి ORS/నీరు తాగండి, తడి గుడ్డతో మెడ & చల్లబరచండి.",
          "పిడుగులు: బలమైన భవనం లోపల లేదా మూసి ఉన్న వాహనంలో ఆశ్రయం పొందండి.",
          "విద్యుత్ పోతే: క్యాండిల్స్‌కు బదులు టార్చ్ వాడండి, పరికరాలను అన్‌ప్లగ్ చేయండి."
        ],
        hi: [
          "लू लगने पर छाया में जाएँ, ORS/पानी पिएँ और गीले कपड़े से शरीर ठंडा करें।",
          "बिजली चमकते समय पक्के भवन या बंद छत वाले वाहन में शरण लें।",
          "बिजली जाने पर मोमबत्ती की जगह टॉर्च का उपयोग करें और उपकरण अनप्लग करें।"
        ]
      },
      after: {
        en: [
          "Check vulnerable neighbours after heatwaves, storms, or long outages.",
          "Report fallen trees, broken pipes, or damaged poles to municipal control rooms.",
          "Document recurring local hazards so community leaders can strengthen resilience."
        ],
        te: [
          "వడదెబ్బ లేదా విద్యుత్ అంతరాయం తర్వాత ఒంటరిగా ఉండే పొరుగువారిని పలకరించండి.",
          "పడిన చెట్లు, పగిలిన పైపుల గురించి మున్సిపల్ కంట్రోల్ రూమ్‌కు తెలియజేయండి.",
          "పునరావృతమయ్యే సమస్యలను అధికారుల దృష్టికి తీసుకెళ్లి శాశ్వత పరిష్కారం కోరండి."
        ],
        hi: [
          "भीषण गर्मी या लंबी बिजली कटौती के बाद बुज़ुर्ग पड़ोसियों का हाल जानें।",
          "गिरे पेड़ों, टूटी पाइपलाइन या खंभों की सूचना नगर निगम को दें।",
          "बार-बार होने वाली स्थानीय समस्याओं को दर्ज करें ताकि सुधार हो सके।"
        ]
      }
    }
  ],

  goBagChecklist: [
    { id: "gb-1", label: "Drinking water (minimum 3 litres per person per day for 3 days)" },
    { id: "gb-2", label: "Non-perishable dry food (biscuits, energy bars, ready-to-eat packs)" },
    { id: "gb-3", label: "First-aid kit, ORS packets, bandages & 7-day essential prescriptions" },
    { id: "gb-4", label: "Waterproof pouch with ID copies, medical records & insurance papers" },
    { id: "gb-5", label: "LED torch, extra batteries, whistle & charged power bank" },
    { id: "gb-6", label: "Face masks, hand sanitizer, wet wipes & clean spare clothing" },
    { id: "gb-7", label: "Printed list of official helplines (112, 108, 101, 1070) & family contacts" },
    { id: "gb-8", label: "Small amount of emergency cash (ATMs & UPI may fail during outages)" }
  ],

  quizQuestions: [
    {
      q: "What is the safest immediate action during an earthquake if you are indoors?",
      options: [
        "Run quickly down the stairs or take the elevator",
        "Drop, Cover your head and neck, and Hold On",
        "Stand right next to a glass window to watch outside",
        "Go out onto the balcony immediately"
      ],
      answer: 1,
      explain: "Most earthquake injuries happen when people run during shaking or get hit by falling glass. Drop, Cover, and Hold On protects your head and vital organs."
    },
    {
      q: "During a flood, how deep can fast-moving water be before it knocks down an adult?",
      options: [
        "Only above waist height (100 cm)",
        "Only above knee height (50 cm)",
        "As little as 15 cm (6 inches)",
        "Floodwater cannot knock down adults"
      ],
      answer: 2,
      explain: "Just 15 cm (6 inches) of swift-moving floodwater can sweep an adult off their feet, and 30–60 cm can carry away vehicles."
    },
    {
      q: "During a cyclone, what should you do when winds suddenly become calm (the 'eye' of the storm)?",
      options: [
        "Stay indoors — violent winds will return shortly from the opposite direction",
        "Drive down to the beach to check the ocean",
        "Climb onto the roof to inspect tiles right away",
        "Assume the cyclone has completely ended without waiting for official notice"
      ],
      answer: 0,
      explain: "The calm eye of a cyclone is temporary. The second eyewall brings sudden, destructive winds — always wait for the official All Clear."
    },
    {
      q: "If someone's clothes catch fire, what is the correct safety rule?",
      options: [
        "Run outside as fast as possible",
        "STOP, DROP to the ground, and ROLL while covering your face",
        "Fan the flames with a towel",
        "Pour cooking oil over the fabric"
      ],
      answer: 1,
      explain: "Running feeds oxygen to the flames. Stop, Drop, and Roll smothers the fire quickly while protecting your face."
    },
    {
      q: "Which of the following should you NEVER do during a chemical gas leak?",
      options: [
        "Move crosswind away from the vapour cloud",
        "Close windows and turn off AC / exhaust fans if sheltering in place",
        "Walk toward the smell to find out what caused it",
        "Rinse exposed skin/eyes with clean running water for 15–20 minutes"
      ],
      answer: 2,
      explain: "Never approach an unknown vapour cloud or smell. Move crosswind/uphill away from the source and follow official alerts."
    },
    {
      q: "Which official emergency number in India connects to Police, Fire, and Ambulance services 24/7?",
      options: ["1800", "112", "1900", "144"],
      answer: 1,
      explain: "112 is India's unified 24/7 National Emergency Response number (alongside 108 for ambulance, 101 for fire, and 1070/1077 for disaster management)."
    },
    {
      q: "After an earthquake, if you smell a possible gas leak indoors, what should you do?",
      options: [
        "Strike a match briefly to inspect the pipe",
        "Flip on the kitchen light switch immediately",
        "Do NOT create sparks — open windows calmly, shut the valve if safe, and exit",
        "Use a hair dryer to blow the smell away"
      ],
      answer: 2,
      explain: "Any spark — even turning a light switch on or off — can ignite leaked gas. Leave switches alone, ventilate, and move outside safely."
    },
    {
      q: "Which rule best reflects LIFELINE's safety principle for emergency information?",
      options: [
        "Share any unverified viral map route immediately",
        "Check the source and last-updated timestamp before trusting an alert or route",
        "Ignore official advisories during disasters",
        "Post people's private home phone numbers publicly"
      ],
      answer: 1,
      explain: "Verified sources and timestamps prevent dangerous misinformation, and LIFELINE never labels unverified places or routes as safe."
    }
  ]
};
