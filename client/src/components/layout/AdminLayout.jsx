import { useState, useEffect, useRef, useCallback } from "react";
import { NavLink, useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  Brain, LayoutDashboard, Users, Activity,
  FileText, BarChart3, Settings, LogOut,
  Menu, X, Bell, ChevronDown, Shield,
  BookOpen, ClipboardList, ChevronRight,
  PanelLeftClose, PanelLeftOpen
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

// ─── Nav items ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: "Dashboard",     path: "/admin/dashboard",      icon: LayoutDashboard, group: "main"   },
  { label: "Users",         path: "/admin/users",          icon: Users,           group: "main"   },
  { label: "Sessions",      path: "/admin/interviews",     icon: Activity,        group: "main"   },
  { label: "Reports",       path: "/admin/reports",        icon: FileText,        group: "main"   },
  { label: "Analytics",     path: "/admin/analytics",      icon: BarChart3,       group: "main"   },
  { label: "Scorecards",    path: "/admin/scorecards",     icon: ClipboardList,   group: "tools"  },
  { label: "Question Bank", path: "/admin/question-bank",  icon: BookOpen,        group: "tools"  },
  { label: "Settings",      path: "/admin/settings",       icon: Settings,        group: "system" },
];

const GROUPS = [
  { key: "main",   label: "Overview" },
  { key: "tools",  label: "Tools"    },
  { key: "system", label: "System"   },
];

const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-violet-500 to-purple-600",
  "from-emerald-500 to-green-600",
  "from-amber-500 to-orange-600",
];

const AUTO_CLOSE_DELAY = 5000; // 5 seconds

function getAvatarColor(name = "") {
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ open, onClose, onMouseEnter, onMouseLeave }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-900 transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo + close button */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/30">
              <Brain size={17} className="text-white" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">InterviewIQ</p>
              <p className="text-xs text-slate-500">Admin Panel</p>
            </div>
          </div>
          {/* Close button — visible on both mobile & desktop */}
          <button
            onClick={onClose}
            title="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-200"
          >
            <X size={17} />
          </button>
        </div>

        {/* Auto-close indicator bar */}
        {open && <AutoCloseBar onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((i) => i.group === group.key);
            return (
              <div key={group.key} className="mb-5">
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">
                  {group.label}
                </p>
                <ul className="space-y-0.5">
                  {items.map((item) => (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === "/admin/dashboard"}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                            isActive
                              ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                              : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <item.icon
                              size={16}
                              className={isActive ? "text-white" : "text-slate-500 group-hover:text-slate-300"}
                            />
                            {item.label}
                            {isActive && <ChevronRight size={13} className="ml-auto text-blue-300" />}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="shrink-0 border-t border-slate-800 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 p-3">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white ${getAvatarColor(user?.name)}`}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Shield size={10} /> Administrator
              </span>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-700 hover:text-red-400"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

// ─── Auto-close progress bar ──────────────────────────────────────────────────
// Thin animated bar at the top of the sidebar showing time remaining before auto-close.
// Pauses on hover (controlled by parent via onMouseEnter/Leave).
function AutoCloseBar({ onMouseEnter, onMouseLeave }) {
  return (
    <div
      className="relative h-0.5 w-full overflow-hidden bg-slate-800"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div
        className="absolute inset-y-0 left-0 bg-blue-500 animate-shrink-bar"
        style={{ animationDuration: `${AUTO_CLOSE_DELAY}ms` }}
      />
    </div>
  );
}

// ─── Top bar ──────────────────────────────────────────────────────────────────
function TopBar({ sidebarOpen, onToggleSidebar }) {
  const { user, logout } = useAuth();
  const [dropOpen, setDropOpen] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();

  const current = NAV_ITEMS.find((i) => location.pathname.startsWith(i.path));

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        {/* Toggle button — works on both mobile and desktop */}
        <button
          onClick={onToggleSidebar}
          title={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
        >
          {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
        </button>

        <div>
          <h2 className="text-sm font-bold text-slate-900">{current?.label || "Admin"}</h2>
          <p className="text-xs text-slate-400">InterviewIQ Admin Panel</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button className="relative rounded-xl p-2 text-slate-500 transition hover:bg-slate-100">
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-blue-600" />
        </button>

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setDropOpen((v) => !v)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white ${getAvatarColor(user?.name)}`}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </span>
            <span className="hidden max-w-[100px] truncate sm:block">{user?.name}</span>
            <ChevronDown
              size={13}
              className={`text-slate-400 transition-transform duration-200 ${dropOpen ? "rotate-180" : ""}`}
            />
          </button>

          {dropOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-slate-100 bg-white py-1.5 shadow-xl">
                <div className="border-b border-slate-100 px-4 py-2.5">
                  <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                  <p className="truncate text-xs text-slate-400">{user?.email}</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-600">
                    <Shield size={10} /> Admin
                  </span>
                </div>
                <button
                  onClick={() => { logout(); navigate("/", { replace: true }); }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// ─── Admin Layout ─────────────────────────────────────────────────────────────
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true); // open by default on desktop
  const timerRef    = useRef(null);
  const hoveredRef  = useRef(false);

  // ── Auto-close logic ────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (!hoveredRef.current) {
        setSidebarOpen(false);
      }
    }, AUTO_CLOSE_DELAY);
  }, []);

  const clearTimer = useCallback(() => {
    clearTimeout(timerRef.current);
  }, []);

  // Start timer whenever sidebar opens
  useEffect(() => {
    if (sidebarOpen) {
      startTimer();
    } else {
      clearTimer();
    }
    return () => clearTimer();
  }, [sidebarOpen, startTimer, clearTimer]);

  function handleMouseEnter() {
    hoveredRef.current = true;
    clearTimer(); // pause countdown while hovering
  }

  function handleMouseLeave() {
    hoveredRef.current = false;
    if (sidebarOpen) startTimer(); // restart countdown after mouse leaves
  }

  function handleToggle() {
    setSidebarOpen((v) => !v);
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      />

      {/* Main content — shifts right when sidebar is open */}
      <div
        className={`flex flex-1 flex-col overflow-hidden transition-all duration-300 ease-in-out ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-0"
        }`}
      >
        <TopBar sidebarOpen={sidebarOpen} onToggleSidebar={handleToggle} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
