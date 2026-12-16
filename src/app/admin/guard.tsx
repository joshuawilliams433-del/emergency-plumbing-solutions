import { redirect } from "next/navigation";
import { ADMIN_MIN_PASSWORD_LENGTH, adminConfigured, isAdmin } from "../../lib/auth";

/** Call at the top of every admin page. */
export async function guard(): Promise<void> {
  if (!adminConfigured() || !(await isAdmin())) redirect("/admin");
}

export function NotConfigured() {
  return (
    <div className="a-login">
      <h1>Admin isn&apos;t set up yet</h1>
      <p>
        Add an <code>ADMIN_PASSWORD</code> environment variable (at least {ADMIN_MIN_PASSWORD_LENGTH} characters) in
        Vercel, then redeploy.
      </p>
    </div>
  );
}
