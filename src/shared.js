// ---- Sing It Home: shared bits ----
// 1) Analytics: SIH.track(name, key, props). Every event goes to our own Supabase table (public.events, insert-only:
//    the public key can add rows but never read them back). A row holds: a random id made on this phone (no name, no account),
//    the browser kind (inapp / ios-safari / ios-other / android / desktop), the paywall test group, the event and its key.
//    No audio, no cookies. The phone also keeps its own copy in localStorage ("sih-ev"). Counting is off for ?debug and local files.
//    /stats/ reads the totals through two read-only functions (funnel, daily_stats).
// 2) In-app browser (TikTok, Instagram, ...) detection and the "Open in Safari" screen.
const SIH = (() => {
  const DB = { url: "https://jepgiymherrulvscuysr.supabase.co", key: "sb_publishable_Z4_x1cbJyLZNByrwuC6Jlg_ut3g_IrY" };
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  let counts = {}; try { counts = JSON.parse(ls("sih-ev") || "{}"); } catch (e) {}
  const q = new URLSearchParams(location.search);
  const src = (q.get("utm_source") || q.get("src") || "").replace(/[^a-z0-9]/gi, "").slice(0, 16).toLowerCase();
  const off = q.has("debug") || q.has("nostats") || location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname);
  const rid = () => (crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  const device = ls("sih-id") || (ls("sih-id", rid()), ls("sih-id")) || rid(), sess = rid().slice(0, 12);
  // paywall A/B: one group per phone, kept forever (?pw=a or ?pw=b forces one for testing)
  const ab = /^[ab]$/.test(q.get("pw") || "") ? q.get("pw") : (ls("sih-ab") || (ls("sih-ab", Math.random() < 0.5 ? "a" : "b"), ls("sih-ab")) || "a");
  function post(path, body) { return fetch(DB.url + "/rest/v1/" + path, { method: "POST", keepalive: true, mode: "cors",
    headers: { apikey: DB.key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(body) }); }
  function send(name, key, props) { if (off) return;
    try { post("events", { device, sess, env, src: src || null, ab, name, key: key || null, day: props && props.day || null, props: props || null }).catch(() => {}); } catch (e) {} }
  function rpc(fn, args) { return fetch(DB.url + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: DB.key, "Content-Type": "application/json" }, body: JSON.stringify(args || {}) }).then(r => r.ok ? r.json() : null).catch(() => null); }
  function track(name, key, props) {
    name = String(name).toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 24); key = key == null ? "" : String(key).toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 50);
    const k = key ? name + "-" + key : name;
    counts[k] = (counts[k] || 0) + 1; ls("sih-ev", JSON.stringify(counts));
    send(name, key, props);
    if (window.SIH_DEBUG) console.log("[track]", env, ab, k, props || "");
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
    ["btnHelpRetry", "btnHelpBack"].forEach(id => { const e = document.getElementById(id); if (e) e.hidden = true; }); document.getElementById("btnCopyLink").hidden = false;
    const add = t => { const li = document.createElement("li"), b = document.createElement("b"), s = document.createElement("span"); b.textContent = steps.children.length + 1; s.textContent = t; li.append(b, s); steps.appendChild(li); };
    const browser = isAndroid ? "Chrome" : "Safari";
    document.getElementById("helpH").textContent = reason === "unavailable" ? "Microphone unavailable" : reason === "denied" ? "Allow the microphone" : "Open this in " + browser + " to sing.";
    if (reason === "denied" || reason === "unavailable") {
      document.getElementById("helpP").textContent = reason === "denied" ? "Allow microphone access to sing or hum along." : "Check that a microphone is connected and ready, then try again.";
      if (reason === "denied") {
        add(isIOS ? "Tap ᴀA in the address bar, then Website Settings." : "Tap the lock or settings icon next to the address.");
        add("Set Microphone to Allow."); add("Reload the page.");
      }
      document.getElementById("helpArrow").hidden = true;
      const r = document.getElementById("btnHelpRetry"), bk = document.getElementById("btnHelpBack"); // blocked mic: the way out is to allow it and load the page again, not to copy the link
      if (r) { r.hidden = false; r.onclick = () => { track("help", "retry"); location.reload(); }; }
      if (bk) { bk.hidden = false; bk.onclick = () => { h.hidden = true; track("help", "back"); }; }
      document.getElementById("btnCopyLink").hidden = !!r;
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
  return { track, rpc, ab, device, view, env, app, isIOS, isAndroid, noMicApi, showHelp, toast, copy, home, ls, counts: () => counts, src };
})();
