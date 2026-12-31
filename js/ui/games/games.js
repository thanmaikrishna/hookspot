/**
 * "Games" tab: a small menu that switches between the three games.
 * The games themselves are in bait-run.js, door-guard.js and reef-post.js.
 */
(() => {
  const section = document.querySelector('section[data-p="sim"]');
  const menu = el("div");
  const games = [
    ["Bait Run", createBaitRun()],
    ["Door Guard", createDoorGuard()],
    ["Reef Post", createReefPost()],
  ];

  /** Shows one game and hides the others. */
  const open = (index) =>
    games.forEach(([, panel], i) => {
      panel.hidden = i !== index;
      menu.children[i].setAttribute("aria-pressed", i === index);
    });

  games.forEach(([name], index) => {
    const button = el("button", name);
    button.onclick = () => open(index);
    menu.append(button);
  });
  section.append(menu, ...games.map(([, panel]) => panel));
  open(0);
})();
