/* Silicon Honda review pages: anonymous visit tracking per executive.
   Sends only: executive code (?e=), branch, event name, star rating, random visit id.
   Never review text, names or contact details. */
(function () {
  "use strict";
  var ENDPOINT = "https://crm.tachyonintelligence.info/e";
  if (!ENDPOINT || ENDPOINT.indexOf("https://") !== 0) return;
  var ok = function (s) { return /^[a-z0-9-]{1,40}$/.test(s || ""); };
  var store = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return v === undefined ? null : v; };
  var q = ""; try { q = (new URLSearchParams(location.search).get("e") || "").toLowerCase(); } catch (e) {}
  var code = ok(q) ? q : (store("sh_e") || "none");
  if (ok(q)) store("sh_e", q);
  var visit = store("sh_v");
  if (!visit) { visit = (Math.random().toString(36).slice(2, 10) + Date.now().toString(36)).slice(0, 20); store("sh_v", visit); }
  var branch = (location.pathname.replace(/\.html$/, "").split("/").filter(Boolean).pop() || "").toLowerCase();
  if (!ok(branch)) branch = "";
  function send(event, rating) {
    try {
      var body = JSON.stringify({ e: code, branch: branch, event: event, rating: rating || "", visit: visit });
      if (navigator.sendBeacon) { try { if (navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain;charset=UTF-8" }))) return; } catch (e) {} }
      fetch(ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=UTF-8" }, body: body });
    } catch (e) {}
  }
  send("page_open");
  try {
    if (typeof ReviewAPI !== "undefined") {
      var te = ReviewAPI.trackEvent;
      ReviewAPI.trackEvent = function (name, props) {
        try { te.call(ReviewAPI, name, props); } catch (e) {}
        if (name === "rating_selected" || name === "review_shown" || name === "google_open") send(name, props && props.rating);
      };
      var sf = ReviewAPI.submitFeedback;
      ReviewAPI.submitFeedback = function (data) {
        send("feedback_sent", data && data.rating);
        return sf.apply(ReviewAPI, arguments);
      };
    }
  } catch (e) {}
})();
