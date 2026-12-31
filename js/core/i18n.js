/**
 * Text for the "Overall" result card in English, Hindi and Telugu.
 *
 * RESULT_TEXT holds the headings and sentences for each language.
 * REASON_TRANSLATIONS maps part of an English warning reason to its Hindi and
 * Telugu wording: [text to look for, Hindi, Telugu].
 *
 * Have a native speaker review these lines before changing or adding any.
 */
const RESULT_TEXT = {
  en: {
    over: "Overall: ",
    high: "High risk",
    care: "Be careful",
    ok: "No strong warning signs",
    model: "The wording is similar to spam messages it has seen before.",
    nomodel: "The wording is not similar to the spam messages it has seen before.",
    found: "Warning signs we found:",
    none: "No warning signs found.",
    bad: "We can be wrong. We can’t confirm who sent this or whether a link has been reported.",
    verify: "Verify through a route you already trust before you click, pay or share.",
    safe: "This is not proof that it is safe.",
  },
  hi: {
    over: "कुल मिलाकर: ",
    high: "बहुत जोखिम भरा",
    care: "सावधान रहें",
    ok: "कोई बुनियादी चेतावनी नहीं मिली",
    local: "यह संदेश हिंदी में है, इसलिए केवल सरल शब्द-जाँच की गई।",
    found: "हमें ये चेतावनी संकेत मिले:",
    none: "कोई चेतावनी संकेत नहीं मिला।",
    bad: "हम गलत भी हो सकते हैं। हम यह पुष्टि नहीं कर सकते कि इसे किसने भेजा या इस लिंक की शिकायत हुई है या नहीं।",
    verify: "क्लिक करने, भुगतान करने या कुछ भी साझा करने से पहले किसी भरोसेमंद तरीके से जाँच लें।",
    safe: "यह इस बात का सबूत नहीं है कि संदेश सुरक्षित है।",
  },
  te: {
    over: "మొత్తం మీద: ",
    high: "ఎక్కువ ప్రమాదం",
    care: "జాగ్రత్తగా ఉండండి",
    ok: "ప్రాథమిక హెచ్చరికలు ఏవీ కనబడలేదు",
    local: "ఈ సందేశం తెలుగులో ఉంది, కాబట్టి సాధారణ పదాల తనిఖీ మాత్రమే జరిగింది.",
    found: "మాకు కనబడిన హెచ్చరిక సంకేతాలు:",
    none: "ఎలాంటి హెచ్చరిక సంకేతాలు కనబడలేదు.",
    bad: "మేము తప్పు కావచ్చు. దీన్ని ఎవరు పంపారో, లేదా లింక్ గురించి ఫిర్యాదు వచ్చిందో లేదో మేము నిర్ధారించలేము.",
    verify: "క్లిక్ చేసే ముందు, చెల్లించే ముందు లేదా ఏదైనా పంచుకునే ముందు, మీరు నమ్మే మార్గంలో నిర్ధారించుకోండి.",
    safe: "ఇది సురక్షితం అనడానికి రుజువు కాదు.",
  },
};

const REASON_TRANSLATIONS = [
  [
    "Contains a link",
    "इसमें एक लिंक है, इसलिए देखें कि वह कहाँ ले जाता है",
    "ఇందులో లింక్ ఉంది, అది ఎక్కడికి వెళ్తుందో చూడండి",
  ],
  [
    "Shortened link",
    "छोटा किया गया लिंक यह छिपाता है कि वह कहाँ जाता है",
    "చిన్నదిగా చేసిన లింక్ అది ఎక్కడికి వెళ్తుందో దాచిపెడుతుంది",
  ],
  [
    "Uses a number instead of",
    "पता वेबसाइट के नाम की जगह सिर्फ़ अंकों का है",
    "వెబ్‌సైట్ పేరుకు బదులు అంకెలు మాత్రమే ఉన్నాయి",
  ],
  ["not encrypted", "कनेक्शन एन्क्रिप्टेड नहीं है", "కనెక్షన్ ఎన్‌క్రిప్ట్ చేయబడలేదు"],
  [
    "OTP, PIN or password (Hindi",
    "ओटीपी, पिन या पासवर्ड माँगा जा रहा है",
    "OTP, పిన్ లేదా పాస్‌వర్డ్ అడుగుతున్నారు",
  ],
  ["pressure or urgency (Hindi", "जल्दबाज़ी या दबाव डाला जा रहा है", "తొందరపెడుతున్నారు లేదా ఒత్తిడి చేస్తున్నారు"],
  ["prize or lottery (Hindi", "इनाम या लॉटरी की बात है", "బహుమతి లేదా లాటరీ ప్రస్తావన ఉంది"],
  ["money or payment (Hindi", "पैसे या भुगतान की बात है", "డబ్బు లేదా చెల్లింపు ప్రస్తావన ఉంది"],
  ["bank account or KYC (Hindi", "बैंक खाते या केवाईसी की बात है", "బ్యాంక్ ఖాతా లేదా కేవైసీ ప్రస్తావన ఉంది"],
  ["arrest or police (Hindi", "गिरफ्तारी या पुलिस की बात है", "అరెస్ట్ లేదా పోలీసుల ప్రస్తావన ఉంది"],
  ["free or a gift card (Hindi", "मुफ़्त चीज़ या गिफ़्ट कार्ड का वादा है", "ఉచిత వస్తువు లేదా గిఫ్ట్ కార్డ్ హామీ ఉంది"],
  ["click (Hindi", "क्लिक करने को कहा जा रहा है", "క్లిక్ చేయమని అడుగుతున్నారు"],
];
