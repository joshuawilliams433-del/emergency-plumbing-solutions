"use client";

import { useActionState } from "react";
import { Lock } from "lucide-react";
import { loginAction, type Result } from "../../app/admin/actions";

export default function LoginForm() {
  const [result, action, pending] = useActionState<Result | null, FormData>(loginAction, null);
  return (
    <form action={action} className="a-login">
      <div className="a-login-mark" aria-hidden="true">
        <span />
      </div>
      <h1>Plumbing Admin</h1>
      <p>Sign in to manage your websites.</p>
      <label className="a-field">
        <span className="a-label">Password</span>
        <input className="a-input" name="password" type="password" autoComplete="current-password" required autoFocus />
      </label>
      {result && !result.ok && (
        <p className="a-error" role="alert">
          {result.error}
        </p>
      )}
      <button type="submit" className="a-btn primary big" disabled={pending}>
        <Lock size={18} aria-hidden="true" />
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
