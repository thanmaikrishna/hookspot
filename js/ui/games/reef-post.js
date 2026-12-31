/**
 * Game 3: Reef Post. Stamp eight letters "hook" or "safe". Medium and Hard add
 * a time limit per letter. Letters come from a shuffled list, so none repeats
 * within a round.
 *
 * createReefPost() returns the game panel.
 */
function createReefPost() {
  const post = el("div"),
    info = el("p", "", "hud"),
    lady = el("div", "\ud83d\udc69\u200d\ud83d\ude80\ud83d\udcee", "lady"),
    letter = el("div", "", "sms letter"),
    hookB = el("button", "\ud83e\ude9d Hook stamp"),
    okB = el("button", "\u2705 Safe stamp"),
    start = el("button", "Open the post office"),
    note = el(
      "p",
      "Finny runs the reef post office. Stamp every letter before it reaches Grandma.",
    );
  note.setAttribute("aria-live", "polite");
  lady.setAttribute("aria-hidden", "true");
  lady.textContent = "\ud83d\udc69\ud83d\udcec";
  // Letters: [text, 1 if it is a scam, why].
  const M = [
    [
      "Your electricity will be cut tonight. Call this number.",
      1,
      "It rushes you and gives its own number.",
    ],
    [
      "Your blood test report is ready at the clinic desk.",
      0,
      "No link, money or secret is requested.",
    ],
    [
      "Earn \u20b95,000 a day liking videos. Pay \u20b9500 to join.",
      1,
      "Real jobs do not charge you to start.",
    ],
    ["Aunty, we reach on Sunday by the morning train.", 0, "An ordinary family update."],
    [
      "Your parcel is stuck. Pay \u20b925 at parce1.example",
      1,
      "A lookalike address asks for payment.",
    ],
    ["School is closed on Friday for the holiday.", 0, "Nothing to click or pay."],
    [
      "We sent you money by mistake. Please send it back now.",
      1,
      "Check your bank balance yourself first.",
    ],
    ["Gas cylinder booked. Delivery expected tomorrow.", 0, "It only shares information."],
    ["Your SIM will stop today. Share the OTP to keep it.", 1, "An OTP request is a hook."],
    ["Choir practice moves to 6 pm this week.", 0, "A simple change of time."],
    ["Invest today and double your money in 7 days!", 1, "Guaranteed quick returns are bait."],
    ["Your spectacles are ready for pickup.", 0, "No pressure and no payment link."],
    [
      "It\u2019s your grandson. I\u2019m in trouble, send money, tell no one.",
      1,
      "Secrecy and urgency: call him on his old number.",
    ],
    ["Water supply will be off from 10 to 12 for repairs.", 0, "Information only."],
    [
      "Your Aadhaar will be cancelled. Verify at the link now.",
      1,
      "Be wary of threats to cancel official documents. Check on the official website.",
    ],
    ["Your fee has been received. Thank you.", 0, "A receipt with nothing to click."],
    [
      "Scan this QR code to receive your prize money.",
      1,
      "You never scan a QR code to receive money.",
    ],
    ["Your train ticket is confirmed for Friday.", 0, "Information only."],
    [
      "Sir, I am from customer care. Install this app to fix your SIM.",
      1,
      "Remote-access apps give strangers control.",
    ],
    [
      "Your electricity bill for this month has been paid.",
      0,
      "A receipt, with nothing requested.",
    ],
    [
      "Congratulations! Free iPhone. Pay the delivery charge only.",
      1,
      "A free prize with a small charge is bait.",
    ],
    ["Your appointment is tomorrow at 10 am.", 0, "A plain reminder."],
    [
      "A parcel in your name has illegal items. Call the officer now.",
      1,
      "Fear and urgency, as in the arrest scam.",
    ],
    [
      "Mom, I lost my phone. This is my friend’s number. Send money.",
      1,
      "Check with the real person on a number you know.",
    ],
    ["Your milk subscription starts on Monday.", 0, "No pressure and nothing to pay."],
    [
      "A refund of ₹4,200 is pending. Share your card details to receive it.",
      1,
      "A real refund does not need your card details, PIN or OTP.",
    ],
    ["The library fine is waived this month.", 0, "Good news with no catch."],
    [
      "Work from home and earn big. Send your bank details to start.",
      1,
      "Never share bank details for a job offer.",
    ],
  ];
  let mail = bag(M);
  let pl = 0,
    cur,
    num = 0,
    right = 0,
    wait;
  // Shows the next letter, or ends the round after eight.
  const nextLetter = () => {
    clearTimeout(wait);
    if (num === 8 || post.closest("[hidden]")) {
      hookB.hidden = okB.hidden = letter.hidden = true;
      start.hidden = false;
      start.textContent = "Play again";
      note.textContent =
        num === 8
          ? "Post delivered! You stamped " + right + " of 8 correctly."
          : "Post office paused.";
      return;
    }
    cur = mail();
    num++;
    info.textContent = "Letter " + num + " of 8 \u00b7 Correct " + right;
    letter.textContent = cur[0];
    letter.hidden = false;
    letter.classList.remove("in");
    void letter.offsetWidth;
    letter.classList.add("in");
    hookB.disabled = okB.disabled = false;
    if (pl) wait = setTimeout(() => stamp(null), [0, 12000, 7000][pl]);
  };
  // Checks the player's stamp and explains the answer.
  const stamp = (v) => {
    clearTimeout(wait);
    hookB.disabled = okB.disabled = true;
    const ok = v === cur[1];
    if (ok) right++;
    note.textContent =
      (v === null ? "Too slow. " : ok ? "Correct! " : "Not quite. ") +
      (cur[1] ? "That was a hook. " : "That was safe. ") +
      cur[2];
    wait = setTimeout(nextLetter, 2600);
  };
  hookB.onclick = () => stamp(1);
  okB.onclick = () => stamp(0);
  start.onclick = () => {
    mail = bag(M);
    num = right = 0;
    start.hidden = true;
    hookB.hidden = okB.hidden = false;
    note.textContent = "";
    nextLetter();
  };
  hookB.hidden = okB.hidden = letter.hidden = true;
  post.append(el("h2", "Reef Post"), lady, info, letter, hookB, okB, note, start);
  levelButtons(lady, (i) => (pl = i));
  return post;
}
