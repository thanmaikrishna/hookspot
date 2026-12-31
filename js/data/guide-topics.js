/**
 * Topics for the guide bot.
 *
 * Each topic has:
 *  - id:     short name, used by "follow" lists
 *  - label:  question shown on a suggestion button (optional)
 *  - match:  [pattern, weight] pairs; a typed question scores the weights of the patterns it matches
 *  - answer: what the bot says
 *  - follow: ids of related topics offered as next questions
 *
 * Order matters when two topics tie: the earlier one wins. Put specific topics first.
 * Contacts and advice follow official guidance: 1930 and cybercrime.gov.in for money
 * lost, Chakshu on sancharsaathi.gov.in for suspicious calls or messages.
 */
const GUIDE_TOPICS = [
  {
    id: "greet",
    match: [[/^\s*(hi+|hello|hey|namaste|good (morning|afternoon|evening))\b/i, 3]],
    answer:
      "Hello! I can help you use HookSpot and tell you what to do about common scams. Pick a question below or type your own.",
    follow: ["start", "shared", "lost"],
  },
  {
    id: "thanks",
    match: [
      [/\b(thanks?|thank you|thx)\b/i, 3],
      [/^\s*(ok|okay|got it|cool|great)\s*[.!]*\s*$/i, 3],
    ],
    answer: "You’re welcome. Stay alert, and ask me anything else if you need to.",
    follow: ["before", "report"],
  },
  {
    id: "shared",
    label: "I shared an OTP or PIN",
    match: [
      [
        /\b(shared|gave|told|sent|read out|entered|typed|disclosed|leaked)\b.*\b(otp|pin|password|code|cvv)\b/i,
        4,
      ],
      [
        /\b(otp|pin|password|code|cvv)\b.*\b(shared|gave|told|sent|leaked|stolen|compromised)\b/i,
        3,
      ],
    ],
    answer:
      "Act now. Call your bank on the official number from your card or its website and ask it to block the card or account. Change your password from a safe device. If money has gone, also call 1930 or report at cybercrime.gov.in. The Emergency tab has a step-by-step checklist.",
    follow: ["lost", "report", "emergency"],
  },
  {
    id: "lost",
    label: "I lost money",
    match: [
      [
        /\b(lost|lose|stolen|debited|deducted|scammed|cheated|defrauded|fraud)\b.*\b(money|rs|rupees|₹|amount|account|savings)\b/i,
        4,
      ],
      [/\bmoney (is |was |got )?(gone|lost|stolen|debited|deducted)\b/i, 4],
      [/\bi (was|got|have been) (scammed|cheated|conned|defrauded)\b/i, 4],
      [/\bi (paid|transferred|sent) (the |them )?(money|₹|rs)\b/i, 3],
    ],
    answer:
      "Call 1930 or report at cybercrime.gov.in as soon as you can, and tell your bank straight away. Save screenshots, phone numbers and transaction IDs. The Emergency tab has the full checklist.",
    follow: ["report", "emergency", "shared"],
  },
  {
    id: "clicked",
    label: "I clicked a link",
    match: [
      [
        /\b(clicked|tapped|opened|visited|pressed)\b.*\b(link|url|site|website|message|attachment)\b/i,
        4,
      ],
      [/\bi (clicked|tapped|opened)\b/i, 3],
    ],
    answer:
      "Don’t enter anything on that page. If you already typed a password or card details, change the password and call your bank. If a file or app was downloaded, remove it. If money has been taken, call 1930.",
    follow: ["installed", "lost", "report"],
  },
  {
    id: "installed",
    label: "I installed an app",
    match: [
      [/\b(installed|downloaded|set up)\b.*\b(app|apk|file|software)\b/i, 4],
      [/\b(anydesk|teamviewer|remote (access|app)|screen ?shar\w*)\b/i, 3],
    ],
    answer:
      "Turn off Wi-Fi and mobile data, uninstall the app, then contact your bank from another phone. Change your passwords from a safe device. If money has gone, call 1930.",
    follow: ["lost", "report", "emergency"],
  },
  {
    id: "card",
    match: [
      [/\b(card|cvv|debit|credit)\b.*\b(shared|gave|told|sent|entered|details|number)\b/i, 3],
      [/\bcard details\b/i, 2],
    ],
    answer:
      "Call your bank now, using the number on the back of your card, and ask it to block the card. Then check your recent transactions.",
    follow: ["lost", "report", "emergency"],
  },
  {
    id: "threat",
    label: "Someone is threatening me",
    match: [
      [/\b(threat\w*|arrest\w*|police|cbi|narcotics|customs|warrant|court|blackmail\w*)\b/i, 3],
      [/\bdigital arrest\b/i, 4],
    ],
    answer:
      "Police, CBI and other agencies do not arrest people over a video call. End the call, don’t pay or share anything, tell someone you trust, and report it on 1930 or at cybercrime.gov.in.",
    follow: ["report", "before", "emergency"],
  },
  {
    id: "family",
    match: [
      [
        /\b(son|daughter|mum|mom|dad|father|mother|brother|sister|grandson|relative|family|friend)\b.*\b(trouble|accident|hospital|new number|arrested|urgent|money)\b/i,
        3,
      ],
      [/\bnew number\b/i, 2],
    ],
    answer:
      "Call your relative on the number you already have before sending anything. Scammers pretend to be family from a new number and rush you to pay.",
    follow: ["before", "report", "number"],
  },
  {
    id: "qr",
    match: [[/\b(qr|upi|collect request|payment request|scan)\b/i, 3]],
    answer:
      "You never need to scan a code or enter your UPI PIN to receive money. Approving a payment request takes money out of your account, so approve only payments you started yourself.",
    follow: ["before", "lost", "report"],
  },
  {
    id: "kyc",
    match: [[/\b(kyc|pan|aadhaar|aadhar|update (my )?(account|details))\b/i, 3]],
    answer:
      "Don’t update KYC through a link in a message. Open your bank’s own app, or visit a branch, to check whether anything is really pending.",
    follow: ["before", "report", "number"],
  },
  {
    id: "prize",
    match: [[/\b(prize|lottery|won|winner|reward|gift|cashback|free|refund)\b/i, 2]],
    answer:
      "Be very wary of any fee demanded up front for a prize, refund, loan or job. You lose the fee, and they ask for more.",
    follow: ["before", "report", "job"],
  },
  {
    id: "job",
    match: [[/\b(job|work from home|part.?time|invest\w*|crypto|returns|double|task)\b/i, 2]],
    answer:
      "Be careful with offers of easy income or guaranteed returns. Don’t pay to start a job, and don’t share bank details for one. Check the company on its official website.",
    follow: ["before", "report", "prize"],
  },
  {
    id: "report",
    label: "How do I report a scam?",
    match: [
      [/\b(report|complain\w*|helpline|1930|chakshu|cybercrime)\b/i, 3],
      [/\bwhere (do|can|to) i (report|complain)\b/i, 4],
      [/\bwho (do|should) i (call|contact)\b/i, 3],
    ],
    answer:
      "If you lost money, call 1930 or report at cybercrime.gov.in, and tell your bank. If you only received a suspicious call or message, report it on Chakshu at sancharsaathi.gov.in. The Check sender tab can build a report for you.",
    follow: ["lost", "emergency", "sender"],
  },
  {
    id: "terms",
    match: [
      [/\b(phishing|smishing|vishing|spam)\b/i, 3],
      [/\bwhat (is|are) (a |an )?(scam|fraud)\b/i, 2],
    ],
    answer:
      "Spam is unwanted bulk messaging. Phishing is an attempt to steal passwords, codes or money by pretending to be someone you trust. By SMS it is called smishing, and by phone call, vishing.",
    follow: ["before", "start", "check"],
  },
  {
    id: "number",
    match: [
      [/\b(unknown|strange|spam)\s+(number|call|caller)\b/i, 3],
      [/\b(is|are) this (number|caller|call) (real|genuine|safe|fake)\b/i, 3],
      [/\bwho (is )?(calling|called)\b/i, 2],
      [/\bcaller id\b/i, 3],
    ],
    answer:
      "HookSpot can’t look up who owns a number, and caller IDs can be faked. Use the Check sender tab for warning signs, then verify by calling the organisation on a number from its official website or your card.",
    follow: ["sender", "before", "report"],
  },
  {
    id: "otp",
    match: [
      [/\bwhat (is|are) (an? )?(otp|one.?time)/i, 4],
      [/\botp\b/i, 1],
    ],
    answer:
      "An OTP is a one-time code your bank or an app sends to confirm it’s you. Anyone who has it can approve a payment or log in as you, so never read it out or type it for someone who contacted you.",
    follow: ["shared", "before", "qr"],
  },
  {
    id: "trust",
    label: "Can I trust the result?",
    match: [
      [/\bcan i (trust|rely on)\b.*\b(result|hookspot|app|tool|answer|score)\b/i, 6],
      [/\bhow (accurate|reliable)\b/i, 3],
      [/\b(accuracy|accurate|reliable)\b/i, 2],
    ],
    answer:
      "Treat it as a second opinion, not proof. It can miss brand-new scams and sometimes raise a false alarm, and it can’t confirm who sent a message. Always verify through your bank’s official app or website.",
    follow: ["result", "privacy", "before"],
  },
  {
    id: "result",
    label: "What does High risk mean?",
    match: [
      [/\b(high risk|be careful|overall)\b/i, 3],
      [/\b(result|score|verdict|gauge)\b/i, 1],
      [/\bwhat does .* mean\b/i, 1],
    ],
    answer:
      "High risk means several checks agree that the message looks like a scam. Be careful means one check found a warning sign. No strong warning signs means nothing obvious was found, which is not proof the message is safe.",
    follow: ["trust", "check", "before"],
  },
  {
    id: "privacy",
    label: "Is my message saved?",
    match: [
      [/\b(private|privacy|saved|stored?|data|upload\w*|server)\b/i, 2],
      [/\bis my (message|data)\b/i, 2],
    ],
    answer:
      "Messages are checked in your browser. They aren’t sent anywhere or saved. The page doesn’t contact any outside service.",
    follow: ["trust", "what", "start"],
  },
  {
    id: "languages",
    label: "Which languages work?",
    match: [[/\b(language|languages|hindi|telugu|tamil|english|translate)\b/i, 3]],
    answer:
      "English, Hindi and Telugu. English messages use the model and the warning rules. Hindi and Telugu messages use keyword rules, and the result is shown in that language. Just paste the message and HookSpot finds the language itself.",
    follow: ["trust", "check", "start"],
  },
  {
    id: "before",
    label: "Should I click, pay or share?",
    match: [
      [
        /\b(should|shall|can|may) i\b.*\b(click|pay|send|share|reply|call|open|install|scan|trust|transfer|give)\b/i,
        4,
      ],
      [/\b(is it|is this) (safe|ok|okay|genuine|real|legit)\b/i, 3],
      [/\bwants? (me )?to (pay|send|share|click)\b/i, 3],
      [/\b(didn.?t|did not|haven.?t|never)\b/i, 1],
    ],
    answer:
      "Hold on. Don’t pay, click or share anything yet. Check through a route you already trust, such as your bank’s own app or an official number. The Before you act tab shows what each kind of request can lead to.",
    follow: ["check", "report", "terms"],
  },
  {
    id: "games",
    label: "How do the games work?",
    match: [[/\b(game|games|play|bait run|door guard|reef post|level|easy|medium|hard)\b/i, 3]],
    answer:
      "Open the Games tab. In Bait Run you steer the fish, eat normal messages and dodge bait. In Door Guard you tap scammers and leave friends alone. In Reef Post you stamp letters as hook or safe. Each game has Easy, Medium and Hard levels.",
    follow: ["start", "tabs", "before"],
  },
  {
    id: "emergency",
    label: "What do I do right now?",
    match: [[/\b(emergency|checklist|what (do|should) i do now|help me now|urgent help)\b/i, 3]],
    answer:
      "Open the Emergency tab for a step-by-step checklist: call your bank, call 1930 or report at cybercrime.gov.in, remove any app you installed, change passwords from a safe device, save evidence and tell someone you trust.",
    follow: ["lost", "shared", "report"],
  },
  {
    id: "tabs",
    match: [[/\b(tab|tabs|menu|sections?|features?)\b/i, 2]],
    answer:
      "Before you act shows what a request can lead to. Check message and Check sender look for warning signs. Games let you practise. Emergency has a checklist. Help and safety and How it works explain the rest.",
    follow: ["start", "games", "check"],
  },
  {
    id: "check",
    match: [[/\b(check|paste|analy[sz]e)\b.*\b(message|text|sms|link)\b/i, 3]],
    answer:
      "Open Check message, paste the message into the box (or try an example) and read the Overall result. It lists the warning signs it found and what to do next.",
    follow: ["result", "sender", "before"],
  },
  {
    id: "sender",
    match: [[/\b(check|verify)\b.*\b(sender|number|caller|email)\b/i, 3]],
    answer:
      "Open Check sender, enter the number, sender ID or email if you have it, say how they contacted you and tick what is true. You get a risk level, the reasons and what to do. It can also build a report.",
    follow: ["number", "report", "before"],
  },
  {
    id: "what",
    label: "What is HookSpot?",
    match: [
      [/\bwhat (is|does) hookspot\b/i, 3],
      [/\bwhat is this (app|site|website|tool)\b/i, 3],
      [/\b(purpose|why (does|do) (this|hookspot) exist)\b/i, 2],
    ],
    answer:
      "HookSpot gives you a second opinion on a suspicious message, caller or request. It checks the wording, warning signs and links, and shows what to do next. It is an awareness tool, not a security product.",
    follow: ["start", "trust", "privacy"],
  },
  {
    id: "unsure",
    match: [
      [/\b(not sure|unsure|don.?t know|doubt|suspicious|looks? (fake|fishy|odd)|confused)\b/i, 2],
    ],
    answer:
      "Pause. Paste the message into Check message, then verify through an official route. If it asks for money, codes or secrecy, treat it as a scam until you have proof it isn’t.",
    follow: ["check", "before", "report"],
  },
  {
    id: "start",
    label: "How do I use HookSpot?",
    match: [
      [/\bhow (do|can|to) (i|we) (use|start|begin)\b/i, 3],
      [/\bget(ting)? started\b/i, 3],
      [/\bhow does (this|it|hookspot) work\b/i, 2],
      [/\bwhat can (you|i) do\b/i, 2],
      [/\bhelp me (use|start)\b/i, 2],
    ],
    answer:
      "Open Check message, paste the message and read the Overall result. Use Check sender for a number, ID or email, and Before you act to see what a request could lead to.",
    follow: ["check", "sender", "games"],
  },
];

/** Shown when no topic matches the question. */
const GUIDE_FALLBACK = {
  id: "fallback",
  answer:
    "I’m not sure about that one. I can help with using HookSpot and with what to do about common scams. Try one of the suggestions below.",
  follow: ["start", "shared", "lost"],
};

/** The first suggestions shown when the guide opens. */
const GUIDE_STARTERS = ["start", "trust", "shared", "lost", "clicked", "report"];

/** The first message shown when the guide opens. */
const GUIDE_WELCOME =
  "Hi! I’m the HookSpot guide. I can help you use the app and tell you what to do about common scams. Pick a question or type your own.";
