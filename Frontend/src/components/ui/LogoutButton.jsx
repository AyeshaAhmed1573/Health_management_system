import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/authContext";

const DASH_FONT =
  "'Manrope','Segoe UI',system-ui,-apple-system,sans-serif";

/**
 * Single logout control used by every role.
 * variant:
 *  - "default"  : outlined button with icon + label (dashboards, headers)
 *  - "sidebar"  : full-width muted button for the dashboard sidebar
 *  - "icon"     : ghost icon-only button (navbar)
 *  - "menu"     : dropdown menu item (navbar user menu)
 */
export default function LogoutButton({ variant = "default", className = "" }) {
  const { logout } = useAuth();

  if (variant === "icon") {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={`text-muted-foreground hover:text-destructive ${className}`}
        onClick={() => logout()}
        title="Log out"
        aria-label="Log out"
      >
        <LogOut className="h-5 w-5" />
      </Button>
    );
  }

  if (variant === "menu") {
    return (
      <DropdownMenuItem
        onClick={() => logout()}
        className="text-destructive cursor-pointer focus:bg-destructive/10"
      >
        <LogOut className="mr-2 h-4 w-4" />
        <span>Log out</span>
      </DropdownMenuItem>
    );
  }

  if (variant === "sidebar") {
    return (
      <button
        onClick={() => logout()}
        className={`mt-auto flex w-full items-center gap-2 rounded-[10px] border border-[#DCE8EE] bg-transparent px-3 py-2.5 text-[13px] font-bold text-[#7A8A92] hover:bg-[#DCE8EE] hover:text-[#2F3A40] ${className}`}
        style={{ fontFamily: DASH_FONT }}
      >
        <LogOut size={15} />
        Log out
      </button>
    );
  }

  return (
    <button
      onClick={() => logout()}
      className={`inline-flex items-center gap-2 rounded-[10px] border-[1.5px] border-[#DCE8EE] bg-white px-4 py-2.5 text-[13px] font-bold text-[#C97B63] hover:opacity-80 ${className}`}
      style={{ fontFamily: DASH_FONT }}
    >
      <LogOut size={15} />
      Log out
    </button>
  );
}
