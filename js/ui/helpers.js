/**
 * Small helpers shared by every UI module.
 */

/** Shorthand for document.getElementById. */
const $ = (id) => document.getElementById(id);

/** Creates an element with optional text and class name. */
function el(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text || "";
  if (className) element.className = className;
  return element;
}

/**
 * Returns a function that hands out the items of a list in random order,
 * reshuffling only after every item has been used once. This keeps games
 * from repeating a message until the whole list has been seen.
 */
function bag(items) {
  let queue = [];
  return () => {
    if (!queue.length) {
      queue = [...items];
      for (let i = queue.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
    }
    return queue.pop();
  };
}

/**
 * Inserts an Easy / Medium / Hard button row before the given element.
 * onChange receives 0, 1 or 2 when a level is chosen. Easy starts selected.
 */
function levelButtons(before, onChange) {
  const row = document.createElement("div");
  ["Easy", "Medium", "Hard"].forEach((name, index) => {
    const button = el("button", name);
    button.setAttribute("aria-pressed", index === 0);
    button.onclick = () => {
      [...row.children].forEach((other) => other.setAttribute("aria-pressed", other === button));
      onChange(index);
    };
    row.append(button);
  });
  before.before(row);
}
