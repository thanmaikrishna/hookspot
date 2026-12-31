/**
 * Extra content on the "Help and safety" tab: spam versus phishing.
 */
(() => {
  const box = document.createElement("div");
  box.className = "box";
  box.innerHTML =
    "<b>Spam or phishing?</b><p><b>Spam</b> is unwanted bulk messaging, such as adverts.</p><p><b>Phishing</b> is an attempt to steal passwords, OTPs or money by pretending to be a trusted person or organisation. Phishing by SMS is called smishing, and by phone call it is called vishing.</p><p>HookSpot checks SMS-style text for phishing signs and links. It does not scan your email.</p>";
  document.querySelector('section[data-p="help"]').append(box);
})();
