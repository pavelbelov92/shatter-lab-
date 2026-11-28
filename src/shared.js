// ---- Sing It Home: shared bits for the landing and the game ----
// 1) Analytics: SIH.track(name, key). Counts are always kept on this phone (localStorage "sih-ev").
//    To send them to a counter service, set GOATCOUNTER to "https://<code>.goatcounter.com/count" (no cookies, no personal data).
// 2) In-app browser (TikTok, Instagram, ...) detection and the "Open in Safari" screen.
const SIH = (() => {
  const GOATCOUNTER = "";
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let counts = {}; try { counts = JSON.parse(ls("sih-ev") || "{}"); } catch (e) {}
  const q = new URLSearchParams(location.search);
  const src = (q.get("utm_source") || q.get("src") || (document.referrer ? (new URL(document.referrer)).hostname : "") || "direct").slice(0, 30);
  if (GOATCOUNTER) { const s = document.createElement("script"); s.async = true; s.src = "https://gc.zgo.at/count.js"; s.dataset.goatcounter = GOATCOUNTER; s.dataset.goatcounterSettings = '{"no_onload":true}'; document.head.appendChild(s); }
  const pending = [];
  function send(path, title) {
    const gc = window.goatcounter;
    if (gc && gc.count) gc.count({ path, title, event: true }); else if (GOATCOUNTER) pending.push([path, title]);
  }
  if (GOATCOUNTER) { const iv = setInterval(() => { if (window.goatcounter && window.goatcounter.count) { clearInterval(iv); pending.splice(0).forEach(p => send(p[0], p[1])); } }, 400); setTimeout(() => clearInterval(iv), 15000); }
  function track(name, key) {
    const k = key ? name + ":" + key : name; counts[k] = (counts[k] || 0) + 1; ls("sih-ev", JSON.stringify(counts));
    send(k, src);
    if (window.SIH_DEBUG) console.log("[track]", k, src);
  }
  function view(page) { track("view", page); }

  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const app = /musical_ly|TikTok|Bytedance|trill/i.test(ua) ? "TikTok" : /Instagram/i.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? "Facebook" :
    /Snapchat/i.test(ua) ? "Snapchat" : /Twitter/i.test(ua) ? "X" : /Line\//i.test(ua) ? "LINE" : /Pinterest/i.test(ua) ? "Pinterest" : /MicroMessenger/i.test(ua) ? "WeChat" : /LinkedInApp/i.test(ua) ? "LinkedIn" : "";
  const noMicApi = !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) || !window.isSecureContext;

  function showHelp(reason, onAnyway) {
    const h = document.getElementById("help"); if (!h) return;
    const steps = document.getElementById("helpSteps"); steps.textContent = "";
    const add = t => { const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span"); b.textContent = steps.children.length + 1; s.textContent = t; li.append(b, s); steps.appendChild(li); };
    const browser = isAndroid ? "Chrome" : "Safari";
    document.getElementById("helpH").textContent = reason === "denied" ? "Let us hear you." : "Open this in " + browser + " to sing.";
    if (reason === "denied") {
      document.getElementById("helpP").textContent = "The mic is blocked, so we can't hear your note.";
      if (isIOS) { add("Tap ᴀA in the address bar, then Website Settings."); add("Set Microphone to Allow."); add("Reload the page."); }
      else { add("Tap the lock or settings icon next to the address."); add("Allow the microphone."); add("Reload the page."); }
      document.getElementById("helpArrow").hidden = true;
    } else {
      document.getElementById("helpP").textContent = (app ? app + "'s" : "This") + " built-in browser can't use your mic.";
      if (isIOS) { add("Tap ••• or the share icon at the top or bottom."); add("Choose “Open in browser” or “Open in Safari”."); add("Or copy the link and paste it in Safari."); }
      else { add("Tap ⋮ at the top right."); add("Choose “Open in browser” or “Open in Chrome”."); add("Or copy the link and paste it in Chrome."); }
      if (isAndroid) { const c = document.getElementById("btnChrome"); c.hidden = false; c.href = "intent://" + location.host + location.pathname + location.search + "#Intent;scheme=https;package=com.android.chrome;end"; }
    }
    document.getElementById("btnCopyLink").onclick = () => copy(location.origin + location.pathname, "Link copied. Paste it in " + browser + ".");
    const any = document.getElementById("btnTryAnyway"); any.hidden = !onAnyway; any.onclick = () => { h.hidden = true; track("help", "anyway"); onAnyway && onAnyway(); };
    h.hidden = false; track("help", reason + (app ? "-" + app : ""));
  }
  function toast(msg) { const t = document.getElementById("toast"); if (!t) return; t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }
  function copy(text, msg) {
    const ok = () => toast(msg || "Copied");
    try { navigator.clipboard.writeText(text).then(ok, () => fallback()); } catch (e) { fallback(); }
    function fallback() { const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { prompt("Copy this link:", text); } ta.remove(); }
  }
  function home() { return location.origin + location.pathname.replace(/play\/?(index\.html)?$/, "").replace(/index\.html$/, ""); }
  return { track, view, app, isIOS, isAndroid, noMicApi, showHelp, toast, copy, home, ls, counts: () => counts, src };
})();
