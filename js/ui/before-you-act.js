/**
 * "Before you act" tab: shows what happens when someone goes along with a
 * common scam request, then the safe alternative.
 *
 * buildBeforeYouAct() returns the finished tab content. Each button plays an
 * animated scene (play) and writes a short explanation underneath.
 */
function buildBeforeYouAct() {
  // ---- Page structure and the animated scene ----
  const act = document.createElement("div");
  act.innerHTML =
    '<h2>Before you act</h2><p>Senders can be faked. So look past who it claims to be. What does it want you to do?</p><div></div><div class="sms" aria-live="polite">Pick one to see what could happen. Quick test: is it urgent, secret, or about money or codes? If it is two of these, stop and check.</div>';
  const scene = document.createElement("div"),
    sv = el("span", "🧑"),
    sl = el("small", ""),
    ss = el("span", "🦹"),
    fam = el("span", ""),
    T = [];
  scene.className = "scene";
  scene.setAttribute("aria-hidden", "true");
  fam.className = "fam";
  scene.append(sv, sl, ss, fam);
  act.querySelector(".sms").before(scene);
  const stepcap = el("p", "");
  stepcap.className = "stepcap";
  stepcap.setAttribute("aria-live", "polite");
  scene.after(stepcap);

  // ---- Helpers that fly an icon across the scene ----
  const shoot = (icon, dir) => {
    const f = el("span", icon);
    f.className = "fly " + dir;
    scene.append(f);
    setTimeout(() => f.remove(), 1250);
  };

  // ---- Scene scripts, one per trick (same order as the buttons below) ----
  // Each step is [delay in ms, kind, icon, caption].
  // kind: s = scammer sends an icon, v = victim sends an icon, c = caption only,
  //       f = show family, x = family is blocked.
  const SC = [
    [
      [0, "s", "💬", "A caller says they are from your bank and asks for the code"],
      [1000, "v", "🔢", "You read out the OTP you just received"],
      [2000, "v", "💸", "They use it to take money from your account"],
    ],
    [
      [0, "s", "💬", "Someone asks you to send money urgently"],
      [1000, "v", "💸", "You send the money"],
      [2000, "s", "💬", "They ask for even more"],
      [3000, "v", "💸", "You send again and the money is gone"],
    ],
    [
      [0, "s", "🔗", "A message tells you to tap a link"],
      [1000, "c", "", "You tap it and land on a fake page that looks real"],
      [1300, "v", "🔑", "You type your password and the page steals it"],
      [2300, "v", "💸", "They log in and take your money"],
    ],
    [
      [0, "s", "📲", "A caller asks you to install an app"],
      [1000, "c", "", "You install it"],
      [1300, "s", "👁️", "Now they can see everything on your phone screen"],
      [2300, "v", "💸", "They use what they see to take your money"],
    ],
    [
      [0, "s", "📞", "A message gives you a number to call"],
      [1000, "v", "📞", "You call it"],
      [1800, "c", "", "The person on the line pressures you to act fast"],
      [2000, "s", "⏰", "“Hurry, or it will be too late!”"],
      [3000, "v", "💸", "Rushed, you pay"],
    ],
    [
      [0, "s", "🔳", "Someone sends a QR code “to receive money”"],
      [1000, "v", "📷", "You scan it"],
      [2000, "v", "💸", "Money leaves your account instead of arriving"],
    ],
    [
      [0, "s", "📩", "You get a payment request"],
      [1000, "v", "✅", "You approve it"],
      [2000, "v", "💸", "The money leaves your account"],
    ],
    [
      [0, "s", "💬", "A caller asks you to share your screen"],
      [1000, "v", "🖥️", "You share it"],
      [1800, "c", "", "They watch you open your bank app"],
      [2000, "s", "👁️", "They see your codes and balance"],
      [3000, "v", "💸", "They take your money"],
    ],
    [
      [0, "s", "💬", "Someone asks for your ID documents"],
      [1000, "v", "🪪", "You send a photo of your ID"],
      [1800, "c", "", "They keep a copy"],
      [2400, "s", "📄", "They use it to open a loan or SIM in your name"],
    ],
    [
      [0, "s", "🎁", "You are told you have won a prize"],
      [1000, "v", "🏷️", "You pay a small fee to claim it"],
      [2000, "s", "💬", "They ask for another fee"],
      [3000, "v", "💸", "You pay again. No prize ever comes"],
    ],
    [
      [0, "s", "📹", "A “police officer” keeps you on a video call"],
      [600, "f", "👪", "Your family could help"],
      [1200, "x", "", "But you are told not to talk to anyone"],
      [2200, "v", "💸", "Alone and scared, you send money"],
    ],
    [
      [0, "s", "🤫", "They tell you to keep this a secret"],
      [800, "f", "👪", "Your family could spot the trick"],
      [1400, "x", "", "But you stay silent"],
      [2400, "v", "💸", "Alone, you send money"],
    ],
    [
      [0, "s", "🏦", "“Move your money to a safe account”"],
      [1000, "v", "💸", "You transfer it"],
      [1800, "c", "", "The “safe account” belongs to the scammer"],
    ],
    [
      [0, "s", "💬", "Someone asks for your card number and CVV"],
      [1000, "v", "💳", "You read them out"],
      [1800, "c", "", "They shop online with your card"],
      [2200, "v", "💸", "Your money is spent"],
    ],
  ];

  // ---- Playing a scene: the bad outcome first, then the safe move ----
  const face = (el, t) => {
    el.textContent = t;
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  };
  function play(n, safeText) {
    T.forEach(clearTimeout);
    T.length = 0;
    scene.querySelectorAll(".fly").forEach((f) => f.remove());
    scene.className = "scene";
    sv.className = "";
    ss.className = "";
    fam.className = "fam";
    fam.textContent = "";
    sv.textContent = "🧑";
    ss.textContent = "🦹";
    sl.textContent = "If you go along";
    stepcap.textContent = "";
    const K = 1.25,
      steps = SC[n],
      last = steps[steps.length - 1][0] * K,
      withFamily = steps.some((s) => s[1] === "f"),
      at = (ms, f) => T.push(setTimeout(f, ms));
    steps.forEach(([ms, kind, x, c]) =>
      at(ms * K, () => {
        if (kind === "s") shoot(x, "fl");
        else if (kind === "v") shoot(x, "fr");
        else if (kind === "f") {
          fam.textContent = x;
          fam.classList.add("show");
        } else if (kind === "x") fam.textContent = "👪🚫";
        stepcap.textContent = c;
      }),
    );
    at(last + 900, () => {
      scene.classList.add("bad");
      face(sv, "😢");
      face(ss, "😈");
      sv.classList.add("wobble");
      stepcap.textContent = "The scammer wins and you are left worse off.";
    });
    at(last + 3200, () => {
      scene.classList.remove("bad");
      scene.classList.add("safe");
      sv.classList.remove("wobble");
      sl.textContent = "Safe move";
      face(sv, "🧑🛡️");
      face(ss, "🦹");
      if (withFamily) {
        fam.textContent = "👪💚";
        fam.classList.add("show");
      } else {
        fam.textContent = "";
        shoot("💬", "fl");
      }
      stepcap.textContent = "Safe move: " + safeText;
    });
    at(last + 4400, () => {
      if (!withFamily) shoot("🚫", "fr");
    });
    at(last + 5400, () => {
      face(ss, "😠");
      face(sv, "😊🛡️");
    });
  }

  // ---- The buttons: [button label, what could go wrong, the safe move] ----
  [
    [
      "Share an OTP",
      "Someone could get into your account or approve a payment.",
      "Don’t share it. No genuine caller needs your OTP read out to them.",
    ],
    [
      "Pay or send money",
      "The money may be hard to recover, and a second demand may follow.",
      "Call the person or company on a number you already had.",
    ],
    [
      "Tap a link",
      "A copy of a real website could collect your password or card details.",
      "Type the official address yourself or open the official app.",
    ],
    [
      "Install an app",
      "It could read your messages or let someone control your phone.",
      "Install nothing a caller or message asks for.",
    ],
    [
      "Call a number",
      "You may reach the scammer, who then pressures you.",
      "Find the number on your card, bill or the official website.",
    ],
    [
      "Scan a QR code",
      "Money could leave your account instead of arriving. You never need to scan a code or enter a PIN to receive money.",
      "Don’t scan codes from strangers to get money.",
    ],
    [
      "Approve a payment request",
      "Accepting a UPI request takes money out of your account.",
      "Approve only payments you started yourself.",
    ],
    [
      "Share your screen",
      "They could watch you open your bank app and read your OTPs.",
      "Never share your screen with someone who contacted you.",
    ],
    [
      "Send ID documents",
      "Your identity could be used for loans or SIM cards in your name.",
      "Share documents only with organisations you contacted yourself, through official channels.",
    ],
    [
      "Pay a fee to receive something",
      "Be very wary of any fee demanded up front for a prize, refund, loan or job. You lose the fee, and they ask for more.",
      "Stop. Check with the organisation on its official website.",
    ],
    [
      "Asked to stay on the call or video",
      "They keep you away from people who could stop you.",
      "Hang up. Real officers do not demand that you stay on a video call.",
    ],
    [
      "Asked to keep it secret",
      "Secrecy stops your family from spotting the trick.",
      "Tell someone you trust before you do anything. A genuine bank, officer or relative can wait while you check.",
    ],
    [
      "Move money to a “safe account”",
      "There is no safe account. The money goes to the scammer.",
      "Speak to your bank at a branch or on its official number.",
    ],
    [
      "Share card details or CVV",
      "Someone could spend your money online.",
      "Never read out your card number, PIN or CVV.",
    ],
  ].forEach(([name, worst, safe], i) => {
    const b = document.createElement("button");
    b.textContent = name;
    act.children[2].append(b);
    b.onclick = () => {
      play(i, safe);
      act.querySelector(".sms").textContent = "If it’s fake: " + worst + "\n\nSafe move: " + safe;
      act.querySelector(".sms").style.whiteSpace = "pre-line";
    };
  });

  return act;
}
