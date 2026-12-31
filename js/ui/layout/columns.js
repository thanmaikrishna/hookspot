/**
 * Splits the "Check message" tab into an input column and a results column.
 *
 * On wide screens the two columns sit side by side (see css/style.css). On
 * phones they simply stack: the input first, then the results.
 * This runs last, after every module has added its widgets to the tab.
 */
(() => {
  const section = document.querySelector('section[data-p="check"]');
  const [caption, ...items] = section.children;
  const input = el("div", "", "col");
  const results = el("div", "", "col");
  const lastInputItem = items.indexOf($("msg")); // everything up to the text box
  items.forEach((item, index) => {
    const isInput = index <= lastInputItem || item === $("seen");
    (isInput ? input : results).append(item);
  });
  section.replaceChildren(caption, input, results);
})();
