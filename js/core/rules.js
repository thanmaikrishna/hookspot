/**
 * Rule-based checks. These are plain pattern rules, not machine learning.
 * They are easy to read and easy to update, which is why the monthly review
 * (see UPDATING.md) happens here.
 *
 * Contents:
 *  - WARNING_RULES / findWarnings(): keyword patterns in a message
 *  - linkSigns(): warning signs in web addresses
 *  - senderRisk(): risk level from what the user knows about the sender
 *  - detectLanguage(): which script the message is written in
 */

/**
 * Each rule is [pattern, reason]. When the pattern matches the message, the
 * reason is shown to the user. Hindi and Telugu patterns have no word
 * boundaries (the \\b word-boundary pattern does not work for them).
 */
const WARNING_RULES = [
  [/https?:|www\.|bit\.ly/i, "Contains a link, so check where it goes"],
  [/\b(otp|pin|cvv|password|kyc)\b/i, "Mentions OTP, PIN, password or KYC"],
  [/\b(urgent|immediately|blocked|suspended|expire[sd]?)\b/i, "Uses pressure or urgency"],
  [/\b(won|winner|prize|reward|lottery|cashback)\b/i, "Mentions a prize or reward"],
  [/\d[\d ]{8,}\d/, "Includes a long number"],
  [/\b(upi|send money|pay|fee|transfer)\b/i, "Asks about money or payment"],
  [/disconnect|new number|parcel.*held/i, "Matches a common scam story"],
  [
    /\b(call|click|tap|reply) (now|here|this)\b|click .{0,30}(link|here)/i,
    "Pushes you to act right now",
  ],
  [
    /\bfree (gift|reward|prize|recharge|offer|iphone)\b|\bgift cards?\b|congratulations/i,
    "Offers a free gift or prize",
  ],
  [
    /ఉచిత|గిఫ్ట్ కార్డ|मुफ्त|मुफ़्त|गिफ्ट कार्ड|गिफ़्ट कार्ड/,
    "Offers something free or a gift card (Hindi or Telugu)",
  ],
  [/క్లిక్|क्लिक/, "Asks you to click (Hindi or Telugu)"],
  [/\b(arrest|warrant|cbi|customs|narcotics)\b/i, "Mentions arrest or a legal threat"],
  [
    /\b(work from home|part[- ]time job|investment|crypto|double your|guaranteed returns?)\b/i,
    "Promises easy money or investment returns",
  ],
  [/\bqr\b|scan (this|the) (code|qr)/i, "Asks you to scan a code"],
  [
    /\b(anydesk|teamviewer|screen ?share|remote access)\b|install (this|our|the|an) app/i,
    "Asks you to install an app or share your screen",
  ],
  [/ओटीपी|पासवर्ड|पिन|ఓటీపీ|పాస్‌?వర్డ్|పిన్/, "Asks for an OTP, PIN or password (Hindi or Telugu)"],
  [/तुरंत|आज ही|ब्लॉक|बंद हो|निलंबित|వెంటనే|బ్లాక్|నిలిపి/, "Uses pressure or urgency (Hindi or Telugu)"],
  [/इनाम|लॉटरी|उपहार|जीता|బహుమతి|లాటరీ|గెలి/, "Mentions a prize or lottery (Hindi or Telugu)"],
  [/पैसे|भुगतान|शुल्क|ट्रांसफर|డబ్బు|చెల్లించ|ఫీజు|బదిలీ/, "Asks about money or payment (Hindi or Telugu)"],
  [/केवाईसी|खाता|बैंक|కేవైసీ|ఖాతా|బ్యాంక్/, "Mentions a bank account or KYC (Hindi or Telugu)"],
  [/गिरफ्तार|पुलिस|सीबीआई|అరెస్ట్|పోలీస్|సీబీఐ/, "Mentions arrest or police (Hindi or Telugu)"],
  [/turant|jaldi/i, "Uses pressure (Hindi in English letters)"],
  [/khata band|account band/i, "Threatens to close your account (Hindi in English letters)"],
  [/paise bhej|paisa bhej|otp bata/i, "Asks for money or an OTP (Hindi in English letters)"],
  [/inaam|lottery jeet/i, "Mentions a prize (Hindi in English letters)"],
];

/** Returns the reasons of every rule that matches the text. */
function findWarnings(text) {
  return WARNING_RULES.filter(([pattern]) => pattern.test(text)).map(([, reason]) => reason);
}

/**
 * Finds web addresses in text and lists warning signs for each one.
 * Returns [{ link, why: [reasons] }]. An empty reason list means nothing
 * suspicious was found, which does not prove the link is safe.
 */
function linkSigns(text) {
  const found =
    text.match(
      /(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|in|net|org|ly|top|xyz|info|co|click|link|me)\b(?:\/\S*)?/gi,
    ) || [];
  return found.map((raw) => {
    const clean = raw.replace(/[.,!?)]+$/, ""),
      why = [];
    let u;
    try {
      u = new URL(/^https?:/i.test(clean) ? clean : "https://" + clean);
    } catch (e) {
      return { link: clean, why: ["The address is malformed"] };
    }
    const host = u.hostname.replace(/^www\./, "");
    if (/^(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd|rb\.gy)$/.test(host))
      why.push("Shortened link hides where it goes");
    if (/^[\d.]+$/.test(host)) why.push("Uses a number instead of a website name");
    if (/^http:/i.test(clean)) why.push("Connection is not encrypted");
    if (/^[a-z]{4,}[01]$/.test(host.split(".")[0]))
      why.push("A number sits where a letter should be, a common look-alike trick");
    if (host.includes("xn--")) why.push("Uses lookalike characters");
    if (u.username) why.push("Text before @ disguises the real site");
    if (/\.(top|xyz|click|link)$/.test(host)) why.push("Unusual ending for an official service");
    if (
      host.includes("-") &&
      /sbi|hdfc|icici|axis|paytm|amazon|flipkart|indiapost|kyc|bank/.test(host)
    )
      why.push("Brand or bank word joined with hyphens, a common imitation pattern");
    return { link: clean, why };
  });
}
/**
 * Scores what the user knows about a sender.
 * o = { from, how, unexpected, claims, asks, rush, secret, stay }.
 * Returns { level, why, steps, score, notes }: why are the risk reasons,
 * notes are neutral "good to know" facts, and score drives the level.
 */
function senderRisk(o) {
  const s = o.from.replace(/[\s()-]/g, ""),
    why = [];
  let score = 0;
  const add = (n, r) => {
    score += n;
    why.push(r);
  };
  const mobile = /^(\+91|91|0)?[6-9]\d{9}$/.test(s),
    mail = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(o.from.trim());
  if (o.claims && mobile)
    add(
      3,
      o.how === "call" || o.how === "sms"
        ? "It claims to be an organisation but uses an ordinary mobile number. Under TRAI rules, businesses must use registered number series or sender IDs for commercial calls and texts."
        : "It claims to be an organisation but contacts you from an ordinary mobile number, which organisations rarely do.",
    );
  const notes = [];
  if (/^140\d{5,}/.test(s))
    notes.push(
      "Numbers starting with 140 are used for registered promotional calls. Even so, never share codes or money.",
    );
  if (/^1600\d{5,}/.test(s))
    notes.push(
      "Numbers starting with 1600 are meant for registered banks and government service calls, but numbers can still be faked.",
    );
  if (/^[A-Z]{2}-[A-Z0-9]{3,9}(-[PSTG])?$/i.test(o.from.trim()))
    notes.push(
      "This looks like a registered-style sender ID. Real messages often use these, but scammers can sometimes imitate them. Check inside your official app.",
    );
  if (o.claims && mail && /@(gmail|yahoo|outlook|hotmail|rediffmail)\./i.test(o.from))
    add(2, "It claims to be an organisation but uses a free email address.");
  if (s.startsWith("+") && !s.startsWith("+91"))
    add(o.claims ? 3 : 1, "The number is from outside India.");
  if (o.asks) add(3, "It asks for money, secret codes or an app install.");
  if (o.rush) add(1, "It uses pressure or threats.");
  if (o.secret) add(2, "It asks for secrecy, which stops others from helping you.");
  if (o.stay) add(2, "It keeps you on the line so you cannot check or ask for help.");
  if (o.unexpected && o.claims) add(1, "You did not expect this contact.");
  const level =
    score >= 3 ? "High risk" : score ? "Be careful" : "No warning signs in what you told us";
  const steps =
    score >= 3
      ? "Do not reply, pay or share anything. End the call or stop the chat. Then contact the organisation through its official website or app, never through the number or link it gave you."
      : score
        ? "Pause. Check with the organisation using a number or app you already trust before you act."
        : "This is not proof that it is genuine. Caller IDs and sender names can be faked, so check through an official route before you share anything.";
  return { level, why, steps, score, notes };
}

/**
 * Works out which script a message is written in.
 * Returns "te" (Telugu), "hi" (Hindi), "other" (another Indian script) or "en".
 */
function detectLanguage(text) {
  const count = (pattern) => (text.match(pattern) || []).length;
  const telugu = count(/[\u0C00-\u0C7F]/g);
  const hindi = count(/[\u0900-\u097F]/g);
  const other = count(/[\u0980-\u0BFF\u0C80-\u0DFF]/g);
  if (telugu > 0 && telugu >= hindi && telugu > other) return "te";
  if (hindi > 0 && hindi >= other) return "hi";
  return other > 0 ? "other" : "en";
}
