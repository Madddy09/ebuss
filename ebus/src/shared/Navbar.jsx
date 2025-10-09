// src/shared/Navbar.jsx
import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export default function Navbar() {
  const [role, setRole] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "light");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  // watch auth and fetch role
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setRole(null);
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        setRole(snap.exists() ? snap.data().role : null);
      } catch {
        setRole(null);
      }
    });
    return () => unsub();
  }, []);

  // check bcrypt-admin session
  useEffect(() => {
    const adminEmail = localStorage.getItem("adminEmail");
    setIsAdminLoggedIn(!!adminEmail);
  }, []);

  // theme handling
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  // glass + shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      if (auth.currentUser) await signOut(auth);
    } finally {
      localStorage.removeItem("adminEmail");
      localStorage.removeItem("adminName");
      setRole(null);
      setIsAdminLoggedIn(false);
      setOpen(false);
      navigate("/");
    }
  };

  const isLoggedIn = !!auth.currentUser || isAdminLoggedIn;

  const navItem =
    "px-3 py-2 rounded-md text-sm font-medium transition hover:bg-white/10 hover:text-white";
  const active =
    "bg-white/20 text-white";

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-white/50
      dark:supports-[backdrop-filter]:bg-gray-900/40 ${scrolled ? "shadow-lg" : ""}`}
    >
      <nav className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 group"
            onClick={() => setOpen(false)}
          >
            {/* Animated logo */}
            <div className="relative">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 blur-md opacity-70 group-hover:opacity-90 group-hover:scale-105 transition" />
              <div className="relative h-10 w-10 grid place-items-center rounded-xl bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow">
                <BusSparkIcon />
              </div>
            </div>
            <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              EbusWala
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-2">
            {(role === "admin" || isAdminLoggedIn) && (
              <>
                <Nav to="/admin" navItem={navItem} active={active}>Dashboard</Nav>
                <Nav to="/admin/drivers" navItem={navItem} active={active}>Drivers</Nav>
                <Nav to="/admin/buses" navItem={navItem} active={active}>Buses</Nav>
                <Nav to="/admin/routes" navItem={navItem} active={active}>Routes</Nav>
                <Nav to="/admin/logs" navItem={navItem} active={active}>Logs</Nav>
              </>
            )}

            {role === "driver" && (
              <Nav to="/driver/dashboard" navItem={navItem} active={active}>My Bus</Nav>
            )}

            {/* Theme */}
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-gray-300 bg-white text-gray-800 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:ring-gray-700"
              title="Toggle theme"
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            {/* Auth buttons */}
            {!isLoggedIn ? (
              <div className="ml-2 flex items-center gap-2">
                <PillLink to="/login" color="blue" icon={<UserIcon />}>
                  User Login
                </PillLink>
                <PillLink to="/register" color="emerald" icon={<UserPlusIcon />}>
                  User Register
                </PillLink>
                <PillLink to="/driver/login" variant="outline" color="blue" icon={<SteeringIcon />}>
                  Driver Login
                </PillLink>
                <PillLink to="/driver/register" variant="soft" color="emerald" icon={<SteeringPlusIcon />}>
                  Driver Register
                </PillLink>
                <PillLink to="/admin/login" color="amber" icon={<ShieldIcon />}>
                  Admin Login
                </PillLink>
              </div>
            ) : (
              <button
                onClick={handleLogout}
                className="ml-2 inline-flex items-center gap-2 rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white shadow hover:bg-rose-700"
              >
                <LogoutIcon />
                Logout
              </button>
            )}
          </div>

          {/* Mobile toggles */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-gray-300 bg-white text-gray-800 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:ring-gray-700"
              title="Toggle theme"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <button
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700"
              aria-label="Toggle menu"
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          className={`md:hidden overflow-hidden transition-[max-height,opacity] duration-300 ${open ? "max-h-[560px] opacity-100" : "max-h-0 opacity-0"}`}
        >
          <div className="pb-4 pt-2 flex flex-col gap-1">
            {(role === "admin" || isAdminLoggedIn) && (
              <>
                <MobileLink to="/admin" label="Dashboard" icon={<DashboardIcon />} onClick={() => setOpen(false)} />
                <MobileLink to="/admin/drivers" label="Drivers" icon={<DriverIcon />} onClick={() => setOpen(false)} />
                <MobileLink to="/admin/buses" label="Buses" icon={<BusIcon />} onClick={() => setOpen(false)} />
                <MobileLink to="/admin/routes" label="Routes" icon={<RouteIcon />} onClick={() => setOpen(false)} />
                <MobileLink to="/admin/logs" label="Logs" icon={<LogsIcon />} onClick={() => setOpen(false)} />
              </>
            )}

            {role === "driver" && (
              <MobileLink to="/driver/dashboard" label="My Bus" icon={<SteeringIcon />} onClick={() => setOpen(false)} />
            )}

            {role === "user" && (
              <>
                <MobileLink to="/search" label="Search" icon={<SearchIcon />} onClick={() => setOpen(false)} />
              </>
            )}

            {!isLoggedIn ? (
              <>
                <SectionTitle>Users</SectionTitle>
                <MobilePill to="/login" label="User Login" icon={<UserIcon />} onClick={() => setOpen(false)} className="bg-blue-600 text-white" />
                <MobilePill to="/register" label="User Register" icon={<UserPlusIcon />} onClick={() => setOpen(false)} className="bg-emerald-600 text-white" />
                <SectionTitle>Drivers</SectionTitle>
                <MobilePill to="/driver/login" label="Driver Login" icon={<SteeringIcon />} onClick={() => setOpen(false)} className="ring-1 ring-blue-600 text-blue-700 bg-white dark:bg-gray-800 dark:text-blue-300 dark:ring-blue-400" />
                <MobilePill to="/driver/register" label="Driver Register" icon={<SteeringPlusIcon />} onClick={() => setOpen(false)} className="bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:ring-emerald-800" />
                <SectionTitle>Admin</SectionTitle>
                <MobilePill to="/admin/login" label="Admin Login" icon={<ShieldIcon />} onClick={() => setOpen(false)} className="bg-amber-400 text-gray-900" />
              </>
            ) : (
              <button
                onClick={() => {
                  handleLogout();
                  setOpen(false);
                }}
                className="mt-2 w-full rounded-lg bg-rose-600 px-4 py-2 text-white shadow hover:bg-rose-700"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>
      {/* thin separator */}
      <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent dark:via-gray-800" />
    </header>
  );
}

/* ---------- Helpers ---------- */
function Nav({ to, navItem, active, children }) {
  return (
    <NavLink to={to} className={({ isActive }) => `${navItem} ${isActive ? active : "text-gray-800 dark:text-gray-200"}`}>
      {children}
    </NavLink>
  );
}

function MobileLink({ to, label, icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-white/20 text-gray-900 dark:text-white" : "text-gray-800 hover:bg-white/10 dark:text-gray-200"
        }`
      }
    >
      <span className="h-5 w-5">{icon}</span>
      {label}
    </NavLink>
  );
}

function MobilePill({ to, label, icon, onClick, className = "" }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`mt-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow ${className}`}
    >
      <span className="h-4 w-4">{icon}</span>
      {label}
    </Link>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="mt-3 mb-1 text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
      {children}
    </div>
  );
}

/* ---------- Icons ---------- */
function BusSparkIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="6" width="18" height="11" rx="2" />
      <path d="M7 17v2M17 17v2M3 12h18" />
      <path d="M12 3l1.5 2.5L16 6l-2.5 1.5L12 10l-1.5-2.5L8 6l2.5-1.5L12 3z" />
    </svg>
  );
}
function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M12 4a1 1 0 011 1v1a1 1 0 11-2 0V5a1 1 0 011-1zm7 7h1a1 1 0 110 2h-1a1 1 0 110-2zM4 11H3a1 1 0 100 2h1a1 1 0 100-2zm8 7a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM7.76 5.76a1 1 0 011.41 0l.7.7a1 1 0 01-1.41 1.41l-.7-.7a1 1 0 010-1.41zm8.48 10.07a1 1 0 011.41 0l.7.7a1 1 0 01-1.41 1.41l-.7-.7a1 1 0 010-1.41zM5.76 16.24a1 1 0 010 1.41l-.7.7A1 1 0 113.64 17l.7-.7a1 1 0 011.41 0zm12.48-9.48a1 1 0 010 1.41l-.7.7a1 1 0 01-1.41-1.41l.7-.7a1 1 0 011.41 0zM12 7a5 5 0 100 10 5 5 0 000-10z" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
      <path d="M21 12.79A9 9 0 1111.21 3a7 7 0 109.79 9.79z" />
    </svg>
  );
}
function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 13h8V3H3v10zm10 8h8V3h-8v18zM3 21h8v-6H3v6z" />
    </svg>
  );
}
function DriverIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 22a8 8 0 10-16 0" />
    </svg>
  );
}
function BusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="12" rx="2" />
      <path d="M6 17v2M18 17v2M3 13h18M8 9h2M12 9h2M16 9h2" />
    </svg>
  );
}
function RouteIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 5a2 2 0 114 0 2 2 0 11-4 0zm10 14a2 2 0 114 0 2 2 0 11-4 0z" />
      <path d="M7 7c6 0 10 4 10 10" />
    </svg>
  );
}
function LogsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16v4H4zM4 10h10v4H4zM4 16h16v4H4z" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3-3" />
    </svg>
  );
}
function TicketIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 7h18v4a2 2 0 110 4v4H3v-4a2 2 0 110-4V7z" />
      <path d="M8 7v10M16 7v10" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2l7 4v6c0 5-3 9-7 10-4-1-7-5-7-10V6l7-4z" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 12a5 5 0 100-10 5 5 0 000 10zM20 22a8 8 0 10-16 0" />
    </svg>
  );
}
function UserPlusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 11V7M14 9h4M9 11a4 4 0 100-8 4 4 0 000 8z" />
      <path d="M3 21a7 7 0 0112 0" />
    </svg>
  );
}
function SteeringIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 12l8-2M12 12L4 10M12 12v8" />
    </svg>
  );
}
function SteeringPlusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 12l8-2M12 12L4 10M12 12v8M16 7v4M14 9h4" />
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 8l4 4-4 4M20 12H9" />
      <path d="M5 5h6v14H5z" />
    </svg>
  );
}

/* Reusable pill link */
function PillLink({ to, children, color = "blue", variant = "solid", icon }) {
  const colorMap = {
    blue: {
      solid: "bg-blue-600 hover:bg-blue-700 text-white",
      outline:
        "ring-1 ring-blue-600 text-blue-700 bg-white hover:bg-blue-50 dark:bg-gray-800 dark:text-blue-300 dark:ring-blue-400",
      soft:
        "bg-blue-50 text-blue-700 ring-1 ring-blue-100 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-200 dark:ring-blue-800",
    },
    emerald: {
      solid: "bg-emerald-600 hover:bg-emerald-700 text-white",
      outline:
        "ring-1 ring-emerald-600 text-emerald-700 bg-white hover:bg-emerald-50 dark:bg-gray-800 dark:text-emerald-300 dark:ring-emerald-400",
      soft:
        "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-200 dark:ring-emerald-800",
    },
    amber: {
      solid: "bg-amber-400 hover:bg-amber-500 text-gray-900",
      outline:
        "ring-1 ring-amber-500 text-amber-700 bg-white hover:bg-amber-50 dark:bg-gray-800 dark:text-amber-300 dark:ring-amber-400",
      soft:
        "bg-amber-50 text-amber-700 ring-1 ring-amber-200 hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-200 dark:ring-amber-800",
    },
  };

  const styles =
    variant === "outline"
      ? colorMap[color].outline
      : variant === "soft"
        ? colorMap[color].soft
        : colorMap[color].solid;

  return (
    <Link
      to={to}
      className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium shadow ${styles}`}
    >
      {icon}
      {children}
    </Link>
  );
}
