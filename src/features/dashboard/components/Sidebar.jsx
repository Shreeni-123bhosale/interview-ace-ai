import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Bot,
  Bookmark,
  BookOpen,
  FileQuestion,
  FileText,
  StickyNote,
  Settings,
  X,
} from "lucide-react";

const menus = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "Questions", icon: FileQuestion, path: "/questions" },
  { name: "Bookmarks", icon: Bookmark, path: "/bookmarks" },
  { name: "Quiz", icon: BookOpen, path: "/quiz" },
  { name: "AI Interview", icon: Bot, path: "/ai-interview" },
  { name: "Resume", icon: FileText, path: "/resume" },
  { name: "Notes", icon: StickyNote, path: "/notes" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

    <aside
      className={`fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-slate-900 p-5 text-white transition-transform duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-cyan-400">
          InterviewAce
        </h1>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.name}
              to={menu.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive
                    ? "bg-cyan-500 text-white"
                    : "hover:bg-slate-800"
                }`
              }
            >
              <Icon size={20} />
              {menu.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
    </>
  );
}

export default Sidebar;

