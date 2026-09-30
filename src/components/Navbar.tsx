"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useDashboardNav } from "@/contexts/DashboardNavContext";
import { useState } from "react";
import Logo from "@/components/Logo";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/cafe", label: "Café" },
  { href: "/books", label: "Books" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const { user, loading, signOut } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { toggleDrawer } = useDashboardNav();

  const isCustomerDashboard = pathname.startsWith("/customer");
  const isManagerDashboard = pathname.startsWith("/manager");
  const isAdminDashboard = pathname.startsWith("/admin");
  const isDashboard = isCustomerDashboard || isManagerDashboard || isAdminDashboard;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  if (loading) {
    return (
      <header
        style={{ background: "#352214", height: 80 }}
        className="sticky top-0 z-50 relative flex items-center px-4 md:px-8"
      >
        {isDashboard ? (
          <>
            <span className="hidden md:flex shrink-0 items-center">
              <Logo className="h-10 w-auto text-accent-gold" />
            </span>
            <span className="md:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center">
              <Logo className="h-8 sm:h-9 w-auto text-accent-gold" />
            </span>
          </>
        ) : (
          <span className="shrink-0 flex items-center">
            <Logo className="h-10 w-auto text-accent-gold" />
          </span>
        )}
      </header>
    );
  }

  return (
    <header
      style={{ background: "#352214", minHeight: 80 }}
      className="sticky top-0 z-50"
    >
      <nav className="relative flex items-center justify-between h-20 px-4 md:px-8">
        {/* Left section: Normal logo on public/desktop, or dashboard hamburger on mobile dashboard */}
        {isDashboard ? (
          <>
            {/* Mobile Dashboard Hamburger (Left) - Opens role-specific dashboard drawer */}
            <div className="md:hidden flex items-center">
              <button
                onClick={toggleDrawer}
                aria-label="Open dashboard navigation"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[6px] text-white hover:text-accent-gold hover:bg-white/10 transition-colors -ml-2"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

            {/* Desktop Logo (Left) */}
            <Link href="/" className="hidden md:flex shrink-0 items-center hover:opacity-90 transition-opacity">
              <Logo className="h-10 w-auto text-accent-gold" />
            </Link>

            {/* Mobile Centered Logo (Center) - Genuinely centered relative to navbar */}
            <div className="md:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
              <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
                <Logo className="h-8 sm:h-9 w-auto text-accent-gold" />
              </Link>
            </div>
          </>
        ) : (
          /* Public Website Logo (Left) */
          <Link href="/" className="shrink-0 flex items-center hover:opacity-90 transition-opacity">
            <Logo className="h-10 w-auto text-accent-gold" />
          </Link>
        )}

        {/* Center Nav Links (desktop) */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold uppercase tracking-wide transition-colors pb-1 ${
                isActive(link.href)
                  ? "text-accent-gold border-b-2 border-accent-gold"
                  : "text-white hover:text-accent-gold border-b-2 border-transparent"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Public Mobile Hamburger (Opens compact right-aligned public navigation popup) */}
          {!isDashboard && (
            <button
              className="md:hidden text-white min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[6px] hover:bg-white/10 transition-colors"
              onClick={() => {
                setMobileOpen(!mobileOpen);
                setDropdownOpen(false);
              }}
              aria-label="Toggle navigation menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          )}

          {/* User Account Button (Desktop & Mobile) */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => {
                  setDropdownOpen(!dropdownOpen);
                  setMobileOpen(false);
                }}
                className="flex items-center gap-1.5 md:gap-2 text-white hover:text-accent-gold transition-colors min-w-[44px] min-h-[44px] justify-center rounded-[6px] hover:bg-white/10"
                aria-label="User account menu"
              >
                <span
                  className="w-8 h-8 rounded-full bg-accent-gold flex items-center justify-center text-primary-dark font-bold text-sm shrink-0 overflow-hidden"
                >
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.name || "Profile"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    user.name ? user.name.charAt(0).toUpperCase() : "U"
                  )}
                </span>
                {/* Down arrow: hidden on mobile completely, visible on desktop */}
                <ChevronDown className="hidden md:inline w-4 h-4" />
              </button>

              {dropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    style={{ background: "#352214" }}
                    className="absolute right-0 top-12 z-50 w-48 rounded-[10px] border border-white/15 shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="flex flex-col gap-0.5">
                      <Link
                        href={
                          user.role === "Administrator"
                            ? "/admin"
                            : user.role === "Manager"
                            ? "/manager"
                            : "/customer"
                        }
                        className="px-3.5 py-2.5 rounded-[6px] text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white hover:bg-white/5 transition-colors min-h-[44px] flex items-center"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Dashboard
                      </Link>
                      <Link
                        href="/customer/profile"
                        className="px-3.5 py-2.5 rounded-[6px] text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white hover:bg-white/5 transition-colors min-h-[44px] flex items-center"
                        onClick={() => setDropdownOpen(false)}
                      >
                        Profile
                      </Link>
                      <hr className="my-1 border-white/10" />
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          signOut();
                        }}
                        className="w-full text-left px-3.5 py-2.5 rounded-[6px] text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white hover:bg-white/5 transition-colors min-h-[44px] flex items-center"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm text-white hover:underline font-semibold transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold bg-accent-gold text-primary-dark px-[18px] py-2 rounded-[6px] hover:opacity-90 transition-opacity"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Public Mobile Navigation Popup (Small right-aligned dropdown menu) */}
        {!isDashboard && mobileOpen && (
          <>
            {/* Click-outside backdrop */}
            <div
              className="fixed inset-0 z-40 md:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />

            {/* Compact right-aligned popup */}
            <div
              style={{ background: "#352214" }}
              className="md:hidden absolute right-4 top-[72px] z-50 w-48 rounded-[10px] border border-white/15 shadow-2xl p-2 animate-in fade-in zoom-in-95 duration-150"
            >
              <div className="flex flex-col gap-0.5">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3.5 py-2.5 rounded-[6px] text-xs font-semibold uppercase tracking-wider transition-colors min-h-[44px] flex items-center ${
                      isActive(link.href)
                        ? "text-accent-gold bg-white/10 font-bold"
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                {!user && (
                  <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10 mt-1">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="px-3.5 py-2 text-xs font-semibold text-white/80 hover:text-white rounded-[6px] hover:bg-white/5 min-h-[44px] flex items-center"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="text-xs font-semibold bg-accent-gold text-primary-dark px-3.5 py-2 rounded-[6px] text-center min-h-[44px] flex items-center justify-center font-bold"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
