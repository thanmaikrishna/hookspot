/**
 * Visual effect on the "Check message" tab: a light beam sweeps across the
 * highlighted preview each time the message text changes.
 */
(() => {
  const preview = $("seen");
  let timer;
  $("msg").addEventListener("input", () => {
    preview.classList.remove("scan");
    void preview.offsetWidth; // restart the CSS animation
    preview.classList.add("scan");
    clearTimeout(timer);
    timer = setTimeout(() => preview.classList.remove("scan"), 1000);
  });
})();
