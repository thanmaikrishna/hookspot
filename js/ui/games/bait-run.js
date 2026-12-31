/**
 * Game 1: Bait Run. Steer Finny the fish up and down, eat normal messages and
 * dodge the bait. Each bite plays a short story about what would happen to
 * Grandma Lakshmi. Drawn on a canvas; the best score is kept in localStorage.
 *
 * createBaitRun() returns the game panel.
 */
function createBaitRun() {
  const c = el("canvas"),
    g = c.getContext && c.getContext("2d"),
    go = el("button", "Dive in"),
    msg = el(
      "p",
      "Grandma Lakshmi has \u20b930,000 saved. Steer Finny, eat normal messages and dodge the bait to reach 150 points. Drag or use the arrow keys.",
    );
  c.id = "run";
  c.width = 360;
  c.height = 440;
  c.tabIndex = 0;
  c.setAttribute("aria-label", "Bait Run game");
  msg.setAttribute("aria-live", "polite");
  const run = el("div");
  run.append(el("h2", "Bait Run"), c, go, msg);
  if (!g) return run; // no canvas support: show the title and text only
  // Normal messages the fish should eat.
  const safe = [
    "Lunch at 1?",
    "Order shipped",
    "Class moved",
    "Happy birthday",
    "Running late",
    "Notes attached",
  ];
  // Bait messages: [text, why it is dangerous]. More are added below; each one maps to one
  // of six short stories (see S).
  const bait = [
    ["Share your OTP", "An OTP is a key. Keep it to yourself."],
    ["Pay fee, win prize", "A real prize does not need a fee."],
    ["KYC ends tonight!", "Deadlines rush you. Check in your bank app."],
    ["Install this app", "Unknown apps can spy on your phone."],
    ["Mum, send money", "Call the old number first."],
    ["Digital arrest!", "Police do not arrest people by video call."],
  ];
  const alias = {};
  let fx = [],
    y = 220,
    aim = 220,
    items = [],
    score = 0,
    lives = 3,
    best = 0,
    on = false,
    last = 0,
    wait = 0,
    t = 0;
  try {
    best = +localStorage.getItem("baitbest") || 0;
  } catch (e) {}
  let lv = 0;
  [
    ["Read this code to me", "An OTP is a key. Keep it to yourself.", "Share your OTP"],
    ["Claim your lucky gift", "A real prize does not need a fee.", "Pay fee, win prize"],
    ["Update PAN at link", "Open your bank app instead.", "KYC ends tonight!"],
    ["Add our support app", "Unknown apps can spy on your phone.", "Install this app"],
    ["New number, pay me", "Call the old number first.", "Mum, send money"],
    ["Stay on video call", "Police do not arrest people by video call.", "Digital arrest!"],
  ].forEach(([t, w, k]) => {
    bait.push([t, w]);
    alias[t] = k;
  });
  safe.push(
    "Call me later",
    "Meeting at 3",
    "Dinner is ready",
    "Bus is here",
    "Good morning",
    "See you soon",
    "Photos sent",
    "Rain today",
    "Lift is working now",
    "Bring an umbrella",
    "Pharmacy is open",
    "Chai at 5?",
    "Reached the station",
    "Flowers for Amma",
    "Recipe sent",
    "Football at 6",
    "Prasad is ready",
    "Cab is outside",
    "You passed! Well done",
    "Visiting on Sunday",
    "Thank you!",
    "Wi-Fi is fixed",
    "Slept well?",
    "Bill paid, thanks",
  );
  [
    ["Send the code now", "An OTP is a key. Keep it to yourself.", "Share your OTP"],
    ["Tell me the PIN", "Nobody genuine asks for your PIN.", "Share your OTP"],
    ["Read card number", "Never read out card details.", "Share your OTP"],
    ["Refund needs a fee", "A real refund does not need a fee first.", "Pay fee, win prize"],
    ["Customs fee to pay", "A real prize does not need a fee.", "Pay fee, win prize"],
    ["Pay to get job", "Real jobs do not charge you to start.", "Pay fee, win prize"],
    ["Gift card needed", "Nobody genuine is paid in gift cards.", "Pay fee, win prize"],
    ["Scan to get cash", "You never scan a QR code to receive money.", "Pay fee, win prize"],
    ["Aadhaar is expiring", "Deadlines rush you. Check on the official site.", "KYC ends tonight!"],
    ["SIM will be blocked", "Check with your operator directly.", "KYC ends tonight!"],
    ["Account on hold!", "Open your bank app yourself.", "KYC ends tonight!"],
    ["Share your screen", "They could see your codes and passwords.", "Install this app"],
    ["Download this file", "Unknown files can spy on your phone.", "Install this app"],
    ["Hi Mum, new phone", "Call the old number first.", "Mum, send money"],
    ["Dad, I am in trouble", "Call them on their old number first.", "Mum, send money"],
    ["Bail money needed", "Fear is used to rush you.", "Mum, send money"],
    ["Parcel has drugs!", "Nobody is arrested over a parcel by video call.", "Digital arrest!"],
    ["CBI case on you", "Police do not arrest people by video call.", "Digital arrest!"],
    ["Do not tell anyone", "Secrecy stops others from helping you.", "Digital arrest!"],
  ].forEach(([t, w, k]) => {
    bait.push([t, w]);
    alias[t] = k;
  });
  // Shuffled draw bags, so a message only repeats after all the others have appeared.
  const nextBait = bag(bait),
    nextSafe = bag(safe);
  // Draws one frame: sea, seaweed, crab, messages, the fish, score and Grandma's savings.
  function draw() {
    const sea = g.createLinearGradient(0, 0, 0, 440);
    sea.addColorStop(0, "#ccccff");
    sea.addColorStop(1, "#3b3d8f");
    g.fillStyle = sea;
    g.fillRect(0, 0, 360, 440);
    g.strokeStyle = "#ffffff88";
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.arc(
        (i * 83 + 400 - ((t * 30) % 400)) % 400,
        440 - ((i * 47 + t * 40) % 440),
        3 + (i % 3),
        0,
        7,
      );
      g.stroke();
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "600 14px system-ui";
    const still = matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches,
      a = still ? 0 : t;
    g.lineCap = "round";
    g.lineWidth = 6;
    g.strokeStyle = "#5fbf9f";
    [20, 48, 300, 338].forEach((x, i) => {
      g.beginPath();
      g.moveTo(x, 440);
      g.quadraticCurveTo(
        x + Math.sin(a * 2 + i) * 16,
        410,
        x + Math.sin(a * 2 + i + 1) * 10,
        375 + (i % 2) * 12,
      );
      g.stroke();
    });
    g.lineWidth = 1;
    g.font = "28px system-ui";
    g.fillText("\ud83e\udd80", 180 + Math.sin(a * 0.6) * 130, 424);
    g.font = "600 14px system-ui";
    items.forEach((o) => {
      g.fillStyle = "#f7f8fc";
      g.beginPath();
      g.ellipse(o.x, o.y, 70, 22, 0, 0, 7);
      g.fill();
      g.fillStyle = "#25264a";
      g.fillText(o.text, o.x, o.y);
    });
    const f = Math.sin(t * 9) * 5;
    g.fillStyle = "#ffb3c7";
    g.beginPath();
    g.moveTo(34, y);
    g.lineTo(14, y - 14 + f);
    g.lineTo(14, y + 14 + f);
    g.fill();
    g.beginPath();
    g.ellipse(50, y, 23, 16, 0, 0, 7);
    g.fill();
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(61, y - 4, 5, 0, 7);
    g.fill();
    g.fillStyle = "#25264a";
    g.beginPath();
    g.arc(62, y - 4, 2.5, 0, 7);
    g.fill();
    fx = fx.filter((p) => t - p.at < 0.9);
    fx.forEach((p) => {
      g.font = "800 24px system-ui";
      g.fillStyle = "#fff";
      g.fillText(p.icon, 80, p.y - (t - p.at) * 50);
      g.font = "600 14px system-ui";
    });
    g.fillStyle = "#25264a";
    g.textAlign = "left";
    g.fillText("Score " + score + "   Best " + best, 12, 18);
    g.textAlign = "right";
    g.fillText("\ud83d\udc75 \u20b9" + (lives * 10000).toLocaleString("en-IN"), 348, 18);
  }
  // Game loop (runs once per animation frame): moves things, spawns messages and checks bites.
  function step(now) {
    if (!on) return;
    if (c.closest("[hidden]")) {
      on = false;
      go.hidden = false;
      go.textContent = "Dive again";
      return;
    }
    const d = Math.min((now - last) / 1000 || 0, 0.05);
    last = now;
    t += d;
    wait -= d;
    y += (aim - y) * Math.min(1, d * 10);
    if (wait <= 0) {
      const isBait = Math.random() < 0.5,
        b = isBait ? nextBait() : null;
      items.push({
        x: 440,
        y: 60 + Math.random() * 350,
        text: isBait ? b[0] : nextSafe(),
        why: isBait ? b[1] : "",
      });
      wait = Math.max(0.8, 1.7 - score / 300) * [1.4, 1, 0.75][lv];
    }
    const speed = (90 + score * 0.6) * [0.65, 1, 1.4][lv];
    items = items.filter((o) => {
      o.x -= speed * d;
      if (o.x - 70 < 72 && o.x + 70 > 30 && Math.abs(o.y - y) < 30) {
        if (o.why) {
          fx.push({ icon: "\ud83e\ude9d Ouch!", y, at: t });
          lives--;
          caught = o.text;
          msg.textContent = "Hooked! " + o.why;
        } else {
          fx.push({ icon: "\u2728 +10", y, at: t });
          score += 10;
          msg.textContent = "Tasty. That one was normal.";
        }
        return false;
      }
      return o.x > -80;
    });
    if (score > best) {
      best = score;
      try {
        localStorage.setItem("baitbest", best);
      } catch (e) {}
    }
    draw();
    if (caught) {
      on = false;
      tell(caught);
      caught = "";
      return;
    }
    if (score >= 150) {
      on = false;
      go.hidden = false;
      go.textContent = "Play again";
      msg.textContent =
        "\ud83c\udf89 Grandma\u2019s savings are safe with \u20b9" +
        (lives * 10000).toLocaleString("en-IN") +
        " left. Now tell someone at home what you learned.";
      return;
    }
    if (lives <= 0) {
      on = false;
      go.hidden = false;
      go.textContent = "Dive again";
      msg.textContent += " Game over: " + score + " points.";
      return;
    }
    requestAnimationFrame(step);
  }
  let caught = "";
  const story = el("div");
  story.className = "story";
  story.hidden = true;
  go.before(story);
  // Stories shown after a bite: [what Grandma does, what the scammer does, what to do instead].
  const S = {
    "Share your OTP": [
      "Grandma reads the code to a \u201cbank man\u201d.",
      "He uses it to approve a payment.",
      "Never read an OTP out to anyone.",
    ],
    "Pay fee, win prize": [
      "Grandma pays a small \u201cprize fee\u201d.",
      "He asks for another, then vanishes. No prize comes.",
      "A real prize does not need a fee.",
    ],
    "KYC ends tonight!": [
      "Grandma rushes to tap the link.",
      "A copycat page steals her banking password.",
      "Open the bank\u2019s own app instead.",
    ],
    "Install this app": [
      "Grandma installs the \u201chelper\u201d app.",
      "Now he can see her screen and codes.",
      "Install nothing a caller asks for.",
    ],
    "Mum, send money": [
      "\u201cMum, it\u2019s me!\u201d says a new number.",
      "The money goes to a stranger.",
      "Call the old number first.",
    ],
    "Digital arrest!": [
      "A fake officer keeps her on video, scared.",
      "She transfers savings to \u201cprove\u201d innocence.",
      "Hang up. Police don\u2019t arrest people over video calls.",
    ],
  };
  // Pauses the game and plays the three-part story for the bait that was eaten.
  function tell(key) {
    story.replaceChildren();
    story.hidden = false;
    c.style.display = "none";
    [
      "\ud83d\udc75\ud83d\udcf1",
      "\ud83e\uddb9\ud83d\udcb8",
      "\ud83d\udc75\ud83d\udee1\ufe0f",
    ].forEach((icons, i) => {
      const f = el("div"),
        pic = el("b", icons);
      pic.setAttribute("aria-hidden", "true");
      f.append(pic, el("span", S[alias[key] || key][i]));
      f.style.animationDelay = i * 1.2 + "s";
      story.append(f);
    });
    const b = el("button", lives > 0 ? "Swim on" : "Try again");
    story.append(b);
    b.onclick = () => {
      // Starts or restarts a round.
      if (lives <= 0) return go.onclick();
      story.hidden = true;
      c.style.display = "";
      items = [];
      on = true;
      last = performance.now();
      requestAnimationFrame(step);
    };
  }
  go.onclick = () => {
    story.hidden = true;
    c.style.display = "";
    items = [];
    score = 0;
    lives = 3;
    y = aim = 220;
    wait = 0;
    on = true;
    go.hidden = true;
    last = performance.now();
    c.focus({ preventScroll: true });
    requestAnimationFrame(step);
  };
  // Mouse or touch: the fish follows the pointer vertically.
  c.onpointermove = c.onpointerdown = (e) => {
    const r = c.getBoundingClientRect();
    aim = Math.max(40, Math.min(415, ((e.clientY - r.top) * 440) / r.height));
  };
  // Keyboard: up and down arrows move the fish.
  c.onkeydown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      aim = Math.max(40, Math.min(415, aim + (e.key === "ArrowUp" ? -45 : 45)));
    }
  };
  levelButtons(c, (i) => (lv = i));
  draw();
  return run;
}
