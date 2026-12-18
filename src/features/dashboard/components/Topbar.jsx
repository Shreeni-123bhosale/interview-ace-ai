import { LogOut, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../../hooks/useAuth";

function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 sm:px-6 md:justify-end">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
      >
        <Menu size={22} />
      </button>

      <div className="flex min-w-0 items-center gap-3 sm:gap-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-500 font-bold text-white">
            {user.fullName.charAt(0).toUpperCase()}
          </div>

          <div className="hidden min-w-0 sm:block">
            <p className="truncate font-semibold text-white">{user.fullName}</p>
            <p className="truncate text-sm text-slate-400">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          aria-label="Logout"
          className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-slate-300 hover:border-cyan-400 hover:text-cyan-400"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
