// ---- Sing It Home: shared bits ----
// 1) Analytics: SIH.track(name, key). Counts are kept on this phone (localStorage "sih-ev") and sent to a shared counter
//    (Abacus, a free counting API: only "+1" on a named counter; no cookies, no names, no device data).
//    Each event is counted twice: in total ("all.") and per browser kind: inapp (TikTok/Instagram/... browser), ios-safari, ios-other, android, desktop.
//    The numbers are on /stats/. Counting is off for ?debug and local files.
// 2) In-app browser (TikTok, Instagram, ...) detection and the "Open in Safari" screen.
const SIH = (() => {
  const NS = "sih-lab-7k3q";
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let counts = {}; try { counts = JSON.parse(ls("sih-ev") || "{}"); } catch (e) {}
  const q = new URLSearchParams(location.search);
  const src = (q.get("utm_source") || q.get("src") || "").replace(/[^a-z0-9]/gi, "").slice(0, 16).toLowerCase();
  const off = q.has("debug") || q.has("nostats") || location.protocol === "file:";
  function hit(k) { if (off) return; try { fetch("https://abacus.jasoncameron.dev/hit/" + NS + "/" + k, { mode: "cors", keepalive: true }).catch(() => {}); } catch (e) {} }
  function track(name, key) {
    const k = (key ? name + "-" + key : name).toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 50);
    counts[k] = (counts[k] || 0) + 1; ls("sih-ev", JSON.stringify(counts));
    hit("all." + k); hit(env + "." + k);
    if (window.SIH_DEBUG) console.log("[track]", env, k);
  }
  function view(page) { track("view", page); if (!ls("sih-seen")) { ls("sih-seen", "1"); track("visitor", "new"); } if (src) track("src", src); }

  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const app = /musical_ly|TikTok|Bytedance|trill/i.test(ua) ? "TikTok" : /Instagram/i.test(ua) ? "Instagram" : /FBAN|FBAV|FB_IAB|FBIOS/i.test(ua) ? "Facebook" :
    /Snapchat/i.test(ua) ? "Snapchat" : /Twitter/i.test(ua) ? "X" : /Line\//i.test(ua) ? "LINE" : /Pinterest/i.test(ua) ? "Pinterest" : /MicroMessenger/i.test(ua) ? "WeChat" : /LinkedInApp/i.test(ua) ? "LinkedIn" : "";
  const env = app ? "inapp" : isIOS ? (/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) ? "ios-other" : "ios-safari") : isAndroid ? "android" : "desktop";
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
    document.getElementById("btnCopyLink").onclick = () => (track("help", "copy"), copy(location.origin + location.pathname, "Link copied. Paste it in " + browser + "."));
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
  return { track, view, env, app, isIOS, isAndroid, noMicApi, showHelp, toast, copy, home, ls, counts: () => counts, src };
})();
