import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api";
import { validatePassword } from "@/lib/validators";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { KeyRound } from "lucide-react";
import { friendlyError } from '../lib/errors';

const ROLE_LOGIN_PATHS = {
  patient: "/patient-login",
  doctor: "/doctor-login",
  laboratory: "/lab-login",
  lab: "/lab-login",
  pharmacy: "/pharmacy-login",
  admin: "/admin-login",
  super_admin: "/admin-login",
  vendor_owner: "/vendor-login",
  vendor_staff: "/vendor-login",
};

export default function ResetPassword() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token") || "";
  const email = params.get("email") || "";
  const loginPath = ROLE_LOGIN_PATHS[params.get("role") || ""] || "/patient-login";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const passwordError = password ? validatePassword(password) : "";
  const mismatch = password !== confirm;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const pwError = validatePassword(password);
    if (pwError) return setError(pwError);
    if (password !== confirm) return setError("Passwords do not match.");
    setBusy(true);
    try { await authApi.resetPassword({ email, token, newPassword: password }); setDone(true); }
    catch (err) { setError(friendlyError(err)); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20">
      <div className="w-full max-w-md rounded-2xl bg-card border p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-primary/10"><KeyRound className="w-6 h-6 text-primary" /></div>
          <h1 className="text-2xl font-bold">Choose a new password</h1>
        </div>
        {!token || !email ? (
          <p className="text-sm">This reset link is incomplete. <a href="/forgot-password" className="text-primary font-semibold">Request a new one</a>.</p>
        ) : done ? (
          <p className="text-sm">Password updated. <a href={loginPath} className="text-primary font-semibold">Sign in</a> with your new password.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div>
              <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" className="rounded-xl pr-10" />
              {passwordError && <p className="text-xs text-red-600 mt-1">{passwordError}</p>}
              <p className="text-xs text-muted-foreground mt-1">At least 8 characters with uppercase, lowercase, a number and a special character.</p>
            </div>
            <div>
              <PasswordInput required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm new password" className="rounded-xl pr-10" />
              {mismatch && <p className="text-xs text-red-600 mt-1">Passwords do not match.</p>}
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={busy || passwordError !== "" || mismatch} className="w-full rounded-xl py-6">{busy ? "Saving…" : "Update password"}</Button>
          </form>
        )}
      </div>
    </div>
  );
}
