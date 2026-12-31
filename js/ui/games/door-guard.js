/**
 * Game 2: Door Guard. Callers pop up at Grandma's windows; tap the scammers
 * before they take a coin and leave family and friends alone. Timed (40 s),
 * with Easy / Medium / Hard levels.
 *
 * createDoorGuard() returns the game panel.
 */
function createDoorGuard() {
  const hud = el("p", "", "hud"),
    house = el("div", "", "house"),
    say = el(
      "p",
      "Scammers are calling Grandma! Tap the tricky ones to shoo them away. Leave family and friends alone.",
    ),
    go = el("button", "Guard the house");
  say.setAttribute("aria-live", "polite");
  const door = el("div");
  door.append(el("h2", "Door Guard"), hud, house, say, go);
  // Scam callers: [what they say, what could happen if they got through].
  const bad = [
    ["Tell me your OTP", "they could approve a payment from her account"],
    ["Pay a parcel fee", "her card details could be stolen"],
    ["You won a lottery!", "she would pay fees for a prize that never comes"],
    ["Police! Pay now", "fear would push her to send her savings"],
    ["Install my app", "they could see her screen"],
    ["Read me the code", "her account could be opened"],
    ["KYC expires today", "a fake page could take her password"],
    ["Grandma, send cash!", "a stranger would get her money"],
    ["Scan this to get money", "the scan could send money out instead"],
    ["Your power gets cut", "she would rush to pay a stranger"],
    ["Job fee: pay first", "the money would be gone and no job comes"],
    ["Double your savings", "she could lose everything she puts in"],
    ["What is your PIN?", "someone could withdraw her money"],
    ["Verify your card", "her card details could be copied"],
    ["Remote help needed", "a stranger could control her phone"],
    ["Tax refund waiting", "she could share bank details for a fake refund"],
    ["Cheap gold offer", "she could pay for gold that never arrives"],
    ["Your son is arrested", "fear could make her send bail money"],
    ["Click for cashback", "a fake page could take her login"],
    ["Update your Aadhaar", "her identity papers could be stolen"],
    ["Wrong transfer, return it", "she could send her own money to a stranger"],
    ["Free recharge today", "a fake link could take her details"],
    ["Loan with no papers", "she would pay fees for a loan that never arrives"],
    ["Win a free trip", "she would be asked for a booking fee"],
    ["Stay on the line", "she would be kept away from help"],
  ];
  // Friendly messages that must not be blocked.
  const good = [
    "Tea on Sunday?",
    "Your library book is due",
    "I reached home",
    "Happy birthday!",
    "Milk is delivered",
    "Dinner at 8?",
    "Call me tonight",
    "The bus is late",
    "See you at temple",
    "I watered the plants",
    "Photos from the trip",
    "Good night",
    "Vegetables arrived",
    "Doctor visit at 11",
    "Temple was lovely",
    "Rain is coming",
    "New recipe, try it?",
    "Cricket on tonight",
    "Neighbour says hello",
    "Chai at five?",
    "Tell Amma I called",
  ];
  // Shuffled draw bags so messages do not repeat until all have been used.
  const nextBad = bag(bad),
    nextGood = bag(good);
  let lv = 0,
    beat = 0;
  const W = Array.from({ length: 6 }, () => {
    const b = el("button", "\ud83e\ude9f", "win");
    house.append(b);
    return b;
  });
  let coins = 5,
    score = 0,
    time = 40,
    timer,
    live = new Map();
  const pick = (a) => a[(Math.random() * a.length) | 0],
    show = () =>
      (hud.textContent =
        (coins > 3 ? "👵😊 " : coins > 1 ? "👵😟 " : "👵😰 ") +
        "\ud83e\ude99 ".repeat(coins) +
        "  Shooed: " +
        score +
        "  Time: " +
        time +
        "s");
  const close = (b) => {
    live.delete(b);
    b.textContent = "\ud83e\ude9f";
    b.classList.remove("up");
  };
  function end(t) {
    clearInterval(timer);
    [...live.keys()].forEach(close);
    go.hidden = false;
    go.textContent = "Play again";
    say.textContent = t;
  }
  function lose(t) {
    coins--;
    say.textContent = t;
    house.classList.remove("shake");
    void house.offsetWidth;
    house.classList.add("shake");
  }
  // Runs once a second: ages callers, takes a coin from missed scammers and adds new callers.
  function tick() {
    if (door.closest("[hidden]")) return end("Game paused. Play again when you are ready.");
    time--;
    live.forEach((v, b) => {
      if (--v.left <= 0) {
        close(b);
        if (v.why) lose("A scammer got through: " + v.why + ".");
      }
    });
    const free = W.filter((b) => !live.has(b));
    if (beat++ % [2, 2, 1][lv] === 0 && free.length && live.size < [2, 3, 4][lv]) {
      const b = pick(free),
        scam = Math.random() < 0.6,
        m = scam ? nextBad() : [nextGood(), ""];
      live.set(b, { why: m[1], left: [7, 5, 3][lv] });
      b.textContent =
        pick(["\ud83d\udc68", "\ud83d\udc69", "\ud83e\uddd1", "\ud83d\udc71"]) + " " + m[0];
      b.classList.add("up");
    }
    show();
    if (coins <= 0) end("The piggy bank is empty. Stop, check and ask someone you trust.");
    else if (time <= 0)
      end("\ud83c\udf89 You saved " + coins + " of 5 coins and shooed " + score + " scammers!");
  }
  W.forEach(
    (b) =>
      (b.onclick = () => {
        const v = live.get(b);
        if (!v) return;
        close(b);
        if (v.why) {
          score++;
          say.textContent = "Shoo! Otherwise " + v.why + ".";
        } else lose("That was a friend. Check before you block.");
        show();
        if (coins <= 0) end("The piggy bank is empty. Try again.");
      }),
  );
  // Starts or restarts a round.
  go.onclick = () => {
    coins = 5;
    score = 0;
    time = 40;
    beat = 0;
    [...live.keys()].forEach(close);
    go.hidden = true;
    say.textContent = "Here they come!";
    show();
    clearInterval(timer);
    timer = setInterval(tick, 1000);
  };
  levelButtons(house, (i) => (lv = i));
  return door;
}
