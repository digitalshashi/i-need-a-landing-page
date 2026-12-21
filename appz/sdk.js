const cfg = window.__APPZ__ || { base: "/" };
const api = cfg.api || cfg.base;
const KEY = "appz-auth:" + api;
let token = null;
try { token = localStorage.getItem(KEY); } catch {}
let me = null;
const subs = new Set();
// Coming back from Google: #appz_token=... signs the visitor in, #appz_error=... explains a failure.
try {
  const h = new URLSearchParams((location.hash || "").slice(1));
  if (h.get("appz_token")) { token = h.get("appz_token"); localStorage.setItem(KEY, token); }
  if (h.get("appz_token") || h.get("appz_error")) { window.__APPZ_AUTH_ERROR__ = h.get("appz_error") || null; history.replaceState(null, "", location.pathname + location.search); }
} catch {}
function setSession(t, u) {
  token = t; me = u || null;
  try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch {}
  subs.forEach((f) => { try { f(me); } catch {} });
}
// Errors are reported to the owner's Error panel on Appz: crashes, failed queries and uploads.
// Each distinct message is sent once per page, at most 10 per page.
const seen = new Set();
let sent = 0;
function report(kind, message, stack) {
  try {
    message = String(message || "").slice(0, 500);
    if (!message || message === "Script error." || /ResizeObserver loop/.test(message)) return;
    const k = kind + "|" + message;
    if (seen.has(k) || sent >= 10) return;
    seen.add(k); sent++;
    const body = JSON.stringify({ kind, message, stack: String(stack || "").slice(0, 4000), url: String(location.href).slice(0, 500) });
    fetch(api + "_api/_error", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch {}
}
if (typeof window !== "undefined" && !window.__APPZ_ERRORS__) {
  window.__APPZ_ERRORS__ = true;
  window.addEventListener("error", (e) => { if (e && (e.error || e.message)) report("crash", e.message || String(e.error), e.error && e.error.stack); });
  window.addEventListener("unhandledrejection", (e) => { const r = e && e.reason; if (r && r.appzHandled) return; report("crash", (r && r.message) || String(r), r && r.stack); });
}
// Sign-in errors (401/403) are expected, not bugs; the server already records failed saved queries.
function fail(kind, what, err, data) {
  err.appzHandled = true;
  if (err.status !== 401 && err.status !== 403 && !(data && data.reported)) report(kind, what + ": " + err.message, err.stack);
  return err;
}
async function call(method, path, body) {
  const headers = {};
  if (body !== undefined) headers["content-type"] = "application/json";
  if (token) headers.authorization = "Bearer " + token;
  const r = await fetch(api + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await r.json().catch(() => ({ error: r.statusText }));
  if (r.status === 401 && token && !path.startsWith("_api/auth/login")) setSession(null, null);
  if (!r.ok) { const e = new Error(data.error || "Request failed"); e.status = r.status; e.data = data; throw e; }
  return data;
}
export const db = {
  // Runs a saved query from server/queries.json. Signed-in users are recognised automatically.
  async run(name, params) {
    try { return await call("POST", "_api/q/" + encodeURIComponent(name), params || {}); }
    catch (e) { throw fail("query", 'Saved query "' + name + '" failed', e, e.data); }
  },
};
export const auth = {
  async signUp({ email, password, name, phone, role } = {}) { const d = await call("POST", "_api/auth/signup", { email, password, name, phone, role }); setSession(d.token, d.user); return d.user; },
  async signIn(email, password) { const d = await call("POST", "_api/auth/login", { email, password }); setSession(d.token, d.user); return d.user; },
  // Sign in with Google (when the owner turned it on). Leaves the page and comes back signed in.
  signInWithGoogle(returnTo) { location.href = api + "_api/auth/google/start?return=" + encodeURIComponent(returnTo || (location.pathname.slice(cfg.base.length - 1) || "/")); },
  providers: () => call("GET", "_api/auth/providers"),
  get lastError() { return (typeof window !== "undefined" && window.__APPZ_AUTH_ERROR__) || null; },
  async signOut() { try { await call("POST", "_api/auth/logout", {}); } catch {} setSession(null, null); },
  async user() { if (!token) return null; if (me) return me; try { me = (await call("GET", "_api/auth/me")).user; } catch { me = null; } return me; },
  current: () => me,
  hasRole: (...roles) => !!me && (me.role === "admin" || roles.includes(me.role)),
  onChange(fn) { subs.add(fn); return () => subs.delete(fn); },
  changePassword: (oldPassword, newPassword) => call("POST", "_api/auth/password", { oldPassword, newPassword }),
  // Admin only: manage the app's users.
  users: {
    list: (q) => call("GET", "_api/auth/users" + (q ? "?q=" + encodeURIComponent(q) : "")).then((d) => d.users),
    create: (u) => call("POST", "_api/auth/users", u).then((d) => d.user),
    update: (id, changes) => call("POST", "_api/auth/users/" + encodeURIComponent(id), changes).then((d) => d.user),
  },
};
export const files = {
  async upload(file) {
    const headers = { "content-type": file.type || "application/octet-stream" };
    if (token) headers.authorization = "Bearer " + token;
    let r, data;
    try {
      r = await fetch(api + "_api/files?name=" + encodeURIComponent(file.name || "file"), { method: "POST", headers, body: file });
      data = await r.json().catch(() => ({ error: r.statusText }));
    } catch (e) { throw fail("upload", "Upload failed", e); }
    if (!r.ok) { const e = new Error(data.error || "Upload failed"); e.status = r.status; throw fail("upload", "Upload of " + (file.name || "a file") + " failed", e, data); }
    return { ...data, url: api + "_api/files/" + data.id };
  },
  url: (id) => api + "_api/files/" + id,
};
export const server = { fetch: (path, init) => fetch(api + "_server" + (path.startsWith("/") ? path : "/" + path), init) };
export const app = { base: cfg.base, name: cfg.name };
export default { db, auth, files, server, app };
