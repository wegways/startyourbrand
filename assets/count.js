/* Visitor counting that asks first. Nothing from Google Analytics loads until someone presses Yes, and they can change their mind on the privacy page.
   The ID comes from this script's own tag: <script src="assets/count.js" data-google-analytics="G-..." defer></script> */
(() => {
  const ID = document.currentScript?.dataset.googleAnalytics ?? "", KEY = "pt_count";
  if (!/^G-[A-Z0-9]{6,12}$/.test(ID) || ID === "G-XXXXXXXXXX") return;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } }, save = v => { try { localStorage.setItem(KEY, v); } catch {} };
  const optedOut = navigator.globalPrivacyControl === true; // The browser already said no
  let loaded = false, box;
  function start() {
    window["ga-disable-" + ID] = false; if (loaded) return; loaded = true;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    // Personal links can carry a name or email, so only campaign labels stay in the address that gets counted
    const u = new URL(location.href), keep = new URLSearchParams(); for (const [k, v] of u.searchParams) if (/^(utm_(source|medium|campaign|content|term)|from)$/.test(k) && !/@/.test(v)) keep.set(k, v.slice(0, 80));
    const from = (() => { try { return document.referrer ? new URL(document.referrer).origin + "/" : ""; } catch { return ""; } })();
    gtag("js", new Date()); gtag("set", { page_location: u.origin + u.pathname + (keep.size ? "?" + keep : ""), page_referrer: from });
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    document.head.append(Object.assign(document.createElement("script"), { async: true, src: "https://www.googletagmanager.com/gtag/js?id=" + ID }));
    // A sent application counts as one, with nothing about who sent it
    for (const [id, form] of [["sb-done", "start a brand"], ["affDone", "affiliate"]]) { const el = document.getElementById(id); if (el) new MutationObserver((_, o) => { if (!el.hidden) { o.disconnect(); gtag("event", "generate_lead", { form }); } }).observe(el, { attributes: true, attributeFilter: ["hidden"] }); }
  }
  function stop() {
    window["ga-disable-" + ID] = true;
    for (const c of document.cookie.split(";").map(x => x.split("=")[0].trim()).filter(x => /^_ga/.test(x))) for (const d of ["", "; domain=" + location.hostname, "; domain=." + location.hostname]) document.cookie = `${c}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  }
  function choose(v) { save(v); v === "yes" ? start() : stop(); box?.remove(); box = null; label(); }
  function label() { const el = document.querySelector("[data-count-state]"); if (el) el.textContent = optedOut ? "Your browser asks sites not to track you, so your visits aren't counted." : { yes: "You said yes. Your visits are counted.", no: "You said no. Your visits aren't counted." }[read()] ?? "You haven't chosen yet, so your visits aren't counted."; }
  function ask() {
    const css = document.createElement("style"); css.textContent = ".ptc{position:fixed;z-index:60;left:16px;bottom:16px;width:min(400px,calc(100vw - 32px));padding:20px;border-radius:16px;background:#fff;color:#1E212A;border:1px solid #CDD3DA;box-shadow:0 18px 44px -16px rgba(30,33,42,.38);font:400 16px/1.5 Geist,system-ui,sans-serif}@media(min-width:860px){.ptc{left:auto;right:24px;bottom:24px}}.ptc b{display:block;font-size:18px;font-weight:650;letter-spacing:-.015em}.ptc p{margin:6px 0 16px;color:#363B46}.ptc a{color:#1B6974;text-underline-offset:3px}.ptc div{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ptc button{font:600 16px/1.2 Geist,system-ui,sans-serif;min-height:46px;padding:10px;border-radius:999px;border:1.5px solid #1E212A;background:#fff;color:#1E212A;cursor:pointer}.ptc button:hover{background:#F4F6F8}.ptc button:focus-visible,.ptc a:focus-visible{outline:3px solid #217F8C;outline-offset:3px}";
    box = document.createElement("section"); box.className = "ptc"; box.setAttribute("aria-label", "Visitor counting");
    box.innerHTML = '<b>Can we count your visit?</b><p>Google Analytics would show us which pages people read. We don\'t use it for ads. <a href="privacy.html#cookies">What it collects</a></p><div><button type="button" data-v="no">No, thanks</button><button type="button" data-v="yes">Yes, count it</button></div>';
    box.addEventListener("click", e => { const v = e.target.dataset?.v; if (v) choose(v); }); document.head.append(css); document.body.append(box);
  }
  const go = () => {
    document.querySelectorAll("[data-count-choice]").forEach(b => { b.disabled = optedOut; b.addEventListener("click", () => choose(b.dataset.countChoice)); }); label();
    if (optedOut) return stop(); const v = read(); v === "yes" ? start() : v !== "no" && !document.querySelector("[data-count-choice]") && ask();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", go) : go();
})();
