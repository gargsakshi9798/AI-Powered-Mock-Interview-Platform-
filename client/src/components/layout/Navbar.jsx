import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Brain, Bell, LogOut, Menu, X, ChevronDown } from "lucide-react";
import { adminNavLinks, candidateNavLinks, publicNavLinks } from "../../config/navigation";
import { useAuth } from "../../context/AuthContext";
import { scrollToSection } from "../../pages/public/Home";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRoleLabel(role) {
  if (role === "admin")     return "Admin";
  if (role === "candidate") return "Candidate";
  return "";
}

// ─── Public nav item ──────────────────────────────────────────────────────────

function PublicNavItem({ item, activeSection, scrolled, onClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome   = location.pathname === "/";
  const isActive = activeSection === item.sectionId;

  function handleClick() {
    if (onClick) onClick();
    if (isHome) {
      scrollToSection(item.sectionId);
    } else {
      navigate("/");
      setTimeout(() => scrollToSection(item.sectionId), 80);
    }
  }

  return (
    <button
      onClick={handleClick}
      className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
        isActive
          ? scrolled
            ? "bg-blue-600 text-white shadow-sm"
            : "bg-blue-50 text-blue-600"
          : scrolled
            ? "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {item.label}
    </button>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [userMenuOpen,  setUserMenuOpen]  = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrolled,      setScrolled]      = useState(false);

  // ── Scroll detection ────────────────────────────────────────────────────────
  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── Section observer (home page only) ───────────────────────────────────────
  useEffect(() => {
    if (location.pathname !== "/") return;

    const sectionIds = publicNavLinks.map((l) => l.sectionId);
    const observer   = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  const isPublic = !user?.role || user.role === "public";
  const links    = user?.role === "candidate"
    ? candidateNavLinks
    : user?.role === "admin"
      ? adminNavLinks
      : null;

  const logoHref = user?.role === "admin"
    ? "/admin/dashboard"
    : user?.role === "candidate"
      ? "/candidate/dashboard"
      : "/";

  function handleLogout() {
    logout();
    setUserMenuOpen(false);
    setMobileOpen(false);
    navigate("/", { replace: true });
  }

  function closeMobile() { setMobileOpen(false); }

  // ── Dynamic header classes ───────────────────────────────────────────────────
  // At top   → full-width, flat, white bg, bottom border
  // Scrolled → floating pill: max-w constrained, rounded-2xl, shadow, border, slight bg blur
  const headerBase = "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-in-out";

  const headerScrolled = scrolled
    ? "px-4 pt-3"          // outer padding creates the "floating" gap from edges
    : "px-0 pt-0";

  const navInner = scrolled
    ? "mx-auto max-w-6xl rounded-2xl border border-slate-200/80 bg-white/95 shadow-lg shadow-slate-200/60 backdrop-blur-md px-5 py-2.5"
    : "mx-auto max-w-7xl border-b border-slate-200 bg-white/95 backdrop-blur-sm px-4 py-3 lg:px-6";

  return (
    <>
      {/* Spacer so content doesn't hide under fixed navbar */}
      <div className={`transition-all duration-300 ${scrolled ? "h-[72px]" : "h-[65px]"}`} />

      <header className={`${headerBase} ${headerScrolled}`}>
        <div className={`${navInner} transition-all duration-300`}>
          <div className="flex items-center justify-between gap-4">

            {/* ── Logo ──────────────────────────────────────────────────── */}
            <Link to={logoHref} className="flex shrink-0 items-center gap-2.5">
              <span className={`rounded-xl bg-blue-600 text-white shadow-sm transition-all duration-300 ${scrolled ? "p-1.5" : "p-2"}`}>
                <Brain size={scrolled ? 18 : 20} />
              </span>
              <span className={`font-bold tracking-tight text-slate-900 transition-all duration-300 ${scrolled ? "text-sm" : "text-base"}`}>
                {user?.role === "admin" ? (
                  <>InterviewIQ <span className="text-blue-600">Admin</span></>
                ) : (
                  "InterviewIQ"
                )}
              </span>
            </Link>

            {/* ── Desktop nav ───────────────────────────────────────────── */}
            <div className="hidden items-center gap-0.5 lg:flex">

              {/* Public scroll buttons */}
              {isPublic && publicNavLinks.map((item) => (
                <PublicNavItem
                  key={item.sectionId}
                  item={item}
                  activeSection={activeSection}
                  scrolled={scrolled}
                />
              ))}

              {/* Candidate / Admin route links */}
              {links && links.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/candidate/dashboard" || item.path === "/admin/dashboard"}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? scrolled
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-blue-50 text-blue-600"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>

            {/* ── Right side ────────────────────────────────────────────── */}
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  {/* Bell */}
                  <button
                    aria-label="Notifications"
                    className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 lg:block"
                  >
                    <Bell size={17} />
                  </button>

                  {/* User dropdown */}
                  <div className="relative hidden lg:block">
                    <button
                      onClick={() => setUserMenuOpen((v) => !v)}
                      aria-expanded={userMenuOpen}
                      aria-haspopup="true"
                      className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 ${
                        scrolled ? "border-slate-200 bg-white shadow-sm" : "border-slate-200 bg-white"
                      }`}
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                      <span className="max-w-[110px] truncate">{user.name}</span>
                      <ChevronDown
                        size={13}
                        className={`text-slate-400 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}
                      />
                    </button>

                    {userMenuOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                        <div className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-slate-100 bg-white py-1.5 shadow-xl">
                          <div className="border-b border-slate-100 px-4 py-2.5">
                            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                            <p className="truncate text-xs text-slate-400">{user.email}</p>
                            <span className="mt-1 inline-block rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-600">
                              {getRoleLabel(user.role)}
                            </span>
                          </div>
                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <LogOut size={15} />
                            Sign out
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="hidden items-center gap-2 lg:flex">
                  <button
                    onClick={() => navigate("/login")}
                    className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    Sign in
                  </button>
                  <button
                    onClick={() => navigate("/register")}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 ${
                      scrolled ? "bg-blue-600" : "bg-blue-600"
                    }`}
                  >
                    Get Started
                  </button>
                </div>
              )}

              {/* Hamburger */}
              <button
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* ── Mobile menu ─────────────────────────────────────────────────── */}
        {mobileOpen && (
          <div className={`mt-1 border border-slate-200/80 bg-white/95 backdrop-blur-md shadow-lg px-4 pb-4 pt-2 lg:hidden ${
            scrolled ? "mx-4 rounded-2xl" : "rounded-none border-x-0 border-t-0"
          }`}>
            <ul className="space-y-0.5">

              {isPublic && publicNavLinks.map((item) => (
                <li key={item.sectionId}>
                  <PublicNavItem
                    item={item}
                    activeSection={activeSection}
                    scrolled={scrolled}
                    onClick={closeMobile}
                  />
                </li>
              ))}

              {links && links.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    end={item.path === "/candidate/dashboard" || item.path === "/admin/dashboard"}
                    onClick={closeMobile}
                    className={({ isActive }) =>
                      `block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-3 border-t border-slate-100 pt-3">
              {isAuthenticated ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                      <p className="truncate text-xs text-slate-400">{user.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => { navigate("/login"); closeMobile(); }}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Sign in
                  </button>
                  <button
                    onClick={() => { navigate("/register"); closeMobile(); }}
                    className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Get Started — it&apos;s free
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
