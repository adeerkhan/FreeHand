// The one-time address token, kept for this origin only. Cookies are host-scoped, not port-scoped, so another
// service on this machine would receive one; the token must never become ambient. The page strips it from the
// address and sends it in an Authorization header, or a query parameter where an <img> or EventSource cannot.
(() => {
  "use strict";
  const KEY = "freehandAuthToken";
  const params = new URLSearchParams(location.search);
  const given = params.get("token");
  const stored = () => {
    try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ""; } catch { return ""; }
  };
  if (given) {
    try { localStorage.setItem(KEY, given); } catch { /* storage refused: keep it in memory */ }
    try { sessionStorage.setItem(KEY, given); } catch { /* storage refused: keep it in memory */ }
    params.delete("token");
    const query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? `?${query}` : "") + location.hash);
  }
  const token = given || stored();
  window.freehandToken = token;
  window.freehandAuthHeaders = () => token ? { Authorization: `Bearer ${token}` } : {};
  window.freehandAuthURL = (path) => token
    ? `${path}${path.includes("?") ? "&" : "?"}token=${encodeURIComponent(token)}` : path;
  // Load the saved UI state before state.js runs, with the same blocking-script order it had before.
  if (token) {
    document.write(`<script src="/api/workbench/bootstrap.js?token=${encodeURIComponent(token)}"><\/script>`);
  }
})();
