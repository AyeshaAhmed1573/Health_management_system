// src/lib/session.js
var API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
var API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");
var ROLES = [
  "patient",
  "doctor",
  "admin",
  "super_admin",
  "laboratory",
  "pharmacy",
  "vendor_owner",
  "vendor_staff"
];
var safeParse = (v) => {
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
};
function getStoredSession() {
  const legacyToken = localStorage.getItem("token");
  const legacyUser = safeParse(localStorage.getItem("user"));
  if (legacyToken && legacyUser) return { token: legacyToken, user: legacyUser };
  for (const role of ROLES) {
    const token = localStorage.getItem(`token_${role}`);
    const user = safeParse(localStorage.getItem(`user_${role}`));
    if (token && user) return { token, user };
  }
  return { token: null, user: null };
}
var getStoredToken = () => getStoredSession().token;
var getStoredUser = () => getStoredSession().user;
var ROLE_LOGIN_PATHS = {
  patient: "/patient-login",
  doctor: "/doctor-login",
  laboratory: "/lab-login",
  pharmacy: "/pharmacy-login",
  admin: "/admin-login",
  vendor_owner: "/vendor-login",
  vendor_staff: "/vendor-login"
};
function updateStoredToken(token) {
  const user = getStoredUser();
  if (user) saveSession(token, user);
  if (localStorage.getItem("token")) localStorage.setItem("token", token);
}
var nativeFetchImpl = null;
var refreshPromise = null;
function refreshAccessToken() {
  if (!refreshPromise) {
    const doFetch = nativeFetchImpl || window.fetch.bind(window);
    refreshPromise = doFetch(`${API_ORIGIN}/api/auth/refresh`, {
      method: "POST",
      credentials: "include"
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      const token = data?.data?.accessToken || data?.accessToken;
      if (!res.ok || !token) throw new Error("Session expired");
      updateStoredToken(token);
      return token;
    }).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}
function forceLogout() {
  const role = getStoredUser()?.role;
  clearSession();
  window.location.href = ROLE_LOGIN_PATHS[role] || "/";
}
function saveSession(token, user) {
  localStorage.setItem(`token_${user.role || "default"}`, token);
  localStorage.setItem(`user_${user.role || "default"}`, JSON.stringify(user));
}
function clearSession() {
  for (const role of [...ROLES, "default"]) {
    localStorage.removeItem(`token_${role}`);
    localStorage.removeItem(`user_${role}`);
  }
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
function installFetchAuth() {
  if (window.__fetchAuthInstalled) return;
  window.__fetchAuthInstalled = true;
  const nativeFetch = window.fetch.bind(window);
  nativeFetchImpl = nativeFetch;
  window.fetch = async (input, init = {}) => {
    let url = typeof input === "string" ? input : input?.url;
    const isRelativeApi = typeof url === "string" && url.startsWith("/api/");
    if (isRelativeApi) url = API_ORIGIN + url;
    const HARDCODED = "http://localhost:3000";
    const rewritten = typeof url === "string" && url.startsWith(HARDCODED + "/") && API_ORIGIN !== HARDCODED;
    if (rewritten) url = API_ORIGIN + url.slice(HARDCODED.length);
    const toApi = typeof url === "string" && (url.startsWith(API_BASE) || url.startsWith(`${API_ORIGIN}/api/`));
    if (!toApi) return nativeFetch(input, init);
    const isAuthPath = typeof url === "string" && url.includes("/auth/");
    const buildHeaders = () => {
      const headers = new Headers(init.headers || (typeof input !== "string" ? input.headers : void 0));
      const token = getStoredToken();
      if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    };
    const doFetch = (headers, retried) => nativeFetch(typeof input === "string" || isRelativeApi || rewritten ? url : input, {
      ...init,
      headers,
      __authRetried: retried
    });
    let res = await doFetch(buildHeaders(), false);
    if (res.status === 401 && !isAuthPath && !init.__authRetried) {
      try {
        await refreshAccessToken();
      } catch {
        forceLogout();
        return new Response(JSON.stringify({ success: false, error: "Session expired" }), {
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }
      const headers = new Headers(init.headers || (typeof input !== "string" ? input.headers : void 0));
      headers.set("Authorization", `Bearer ${getStoredToken()}`);
      res = await doFetch(headers, true);
    }
    return res;
  };
}
async function openProtectedFile(url) {
  if (url.startsWith("/uploads/")) url = "/api/admin/files/" + url.slice("/uploads/".length);
  const absolute = url.startsWith("http") ? url : API_ORIGIN + url;
  const res = await fetch(absolute);
  if (!res.ok) throw new Error("Could not open the file (access denied or missing)");
  if ((res.headers.get("content-type") || "").includes("application/json")) {
    const data = await res.json();
    if (data.url) {
      window.open(data.url, "_blank", "noopener");
      return;
    }
    throw new Error("File not available");
  }
  const blobUrl = URL.createObjectURL(await res.blob());
  window.open(blobUrl, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(blobUrl), 6e4);
}
export {
  API_BASE,
  ROLES,
  clearSession,
  getStoredSession,
  getStoredToken,
  getStoredUser,
  installFetchAuth,
  openProtectedFile,
  refreshAccessToken,
  saveSession,
  updateStoredToken
};
