import { LogOut } from "lucide-react";
import { logoutAction } from "../../app/admin/actions";

export default function SignOut() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="a-bar-btn" aria-label="Sign out">
        <LogOut size={17} aria-hidden="true" />
        <span>Sign out</span>
      </button>
    </form>
  );
}
