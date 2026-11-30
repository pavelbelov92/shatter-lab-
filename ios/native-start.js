// Keep microphone access in the original click handler's user gesture.
(() => {
  const play = document.getElementById("btnPlay");
  const label = document.getElementById("playTxt");
  const home = document.getElementById("s-land");
  const help = document.getElementById("help");
  const posters = document.getElementById("posterDialog");
  let previousLabel = null;
  let allowRestart = false;
  let restartTimer;

  const transition = new MutationObserver(() => {
    if (!home.hidden && help.hidden && !posters.open) return;
    finishStarting();
  });
  function finishStarting() {
    if (previousLabel === null) return;
    transition.disconnect();
    clearTimeout(restartTimer);
    if (allowRestart || label.textContent === "Starting…") label.textContent = previousLabel;
    allowRestart = false;
    previousLabel = null;
    play.removeAttribute("aria-busy");
  }
  document.addEventListener("sih-mic-cancel", finishStarting);

  play.addEventListener("click", event => {
    if (previousLabel !== null) {
      event.stopImmediatePropagation();
      if (allowRestart) location.reload();
      return;
    }
    previousLabel = label.textContent;
    label.textContent = "Starting…";
    play.setAttribute("aria-busy", "true");
    restartTimer = setTimeout(() => {
      allowRestart = true;
      label.textContent = "Restart audio";
      play.removeAttribute("aria-busy");
    }, 15000);
    transition.observe(posters, { attributes: true, attributeFilter: ["open"] });
    for (const screen of [home, help]) {
      transition.observe(screen, { attributes: true, attributeFilter: ["hidden"] });
    }
    try {
      if (navigator.audioSession) navigator.audioSession.type = "play-and-record";
    } catch { /* Some WebKit versions manage the session themselves. */ }
  }, { capture: true });
})();
