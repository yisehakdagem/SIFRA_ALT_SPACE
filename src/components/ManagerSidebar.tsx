"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";
import {
  LayoutDashboard,
  Coffee,
  UtensilsCrossed,
  Package,
  Receipt,
  BookOpen,
  ArrowLeftRight,
  CalendarDays,
  BarChart3,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { href: "/manager", label: "Overview", icon: LayoutDashboard },
  { href: "/manager/pos", label: "Café POS", icon: Coffee },
  { href: "/manager/menu-items", label: "Menu Items", icon: UtensilsCrossed },
  { href: "/manager/inventory", label: "Inventory", icon: Package },
  { href: "/manager/orders", label: "Orders History", icon: Receipt },
  { href: "/manager/books", label: "Library Books", icon: BookOpen },
  { href: "/manager/borrowings", label: "Borrowings", icon: ArrowLeftRight },
  { href: "/manager/events", label: "Events", icon: CalendarDays },
  { href: "/manager/reports", label: "Reports", icon: BarChart3 },
];

export default function ManagerSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const activeItem = navItems.find((item) => item.href === pathname);

  return (
    <>
      {/* Mobile Top Header */}
      <header
        style={{ background: "#352214" }}
        className="md:hidden sticky top-0 z-40 w-full text-white px-4 py-3 flex items-center justify-between border-b border-white/10 shadow-sm"
      >
        <div className="flex items-center gap-2.5">
          <Link href="/manager" className="flex items-baseline gap-1.5">
            <span className="font-serif font-bold text-xl text-accent-gold tracking-wide">
              Sifra
            </span>
            <span className="text-[10px] text-white/50 uppercase tracking-widest font-semibold">
              Manager
            </span>
          </Link>
          {activeItem && (
            <span className="text-white/40 text-xs hidden xs:inline truncate max-w-[120px]">
              / {activeItem.label}
            </span>
          )}
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[6px] text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Mobile Navigation Drawer */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div
            style={{ background: "#352214" }}
            className="relative w-72 max-w-[85vw] text-white p-6 flex flex-col h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200"
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
              <div>
                <span className="font-serif font-bold text-xl text-accent-gold tracking-wide">
                  Sifra
                </span>
                <p className="text-xs text-white/40 mt-0.5 uppercase tracking-widest font-semibold">
                  Manager Dashboard
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[6px] text-white/60 hover:text-white hover:bg-white/10"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  className={`min-h-[44px] ${pathname === href ? "nav-item-active" : "nav-item-inactive"}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </Link>
              ))}
              <div className="pt-4">
                <Link
                  href="/"
                  onClick={() => setIsOpen(false)}
                  className="min-h-[44px] nav-item-inactive text-white/40 hover:text-white/70"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  Back to Main
                </Link>
              </div>
            </nav>

            <div className="mt-4 border-t border-white/10 pt-4">
              <LogoutButton redirectUrl="/staff-login" />
            </div>
          </div>
        </div>
      )}

      {/* Desktop Sidebar (Preserved exactly as-is) */}
      <aside
        style={{ background: "#352214" }}
        className="w-64 text-white p-6 hidden md:flex flex-col h-screen sticky top-0 shrink-0"
      >
        <div className="mb-8">
          <span className="font-serif font-bold text-xl text-accent-gold tracking-wide">
            Sifra
          </span>
          <p className="text-xs text-white/40 mt-1 uppercase tracking-widest font-semibold">
            Manager Dashboard
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={pathname === href ? "nav-item-active" : "nav-item-inactive"}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          ))}
          <div className="pt-4">
            <Link href="/" className="nav-item-inactive text-white/40 hover:text-white/70">
              <ArrowLeft className="w-4 h-4 shrink-0" />
              Back to Main
            </Link>
          </div>
        </nav>

        <div className="mt-4 border-t border-white/10 pt-4">
          <LogoutButton redirectUrl="/staff-login" />
        </div>
      </aside>
    </>
  );
}
